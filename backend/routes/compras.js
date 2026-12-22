const express = require("express");
const crypto = require("crypto");
const pool = require("../config/database");
const authMiddleware = require("../middleware/authMiddleware");
const autorizarPerfil = require("../middleware/autorizarPerfil");

const router = express.Router();

// Calcular o valor proporcional do primeiro mês
function calcularValorProporcional(valorMensal, dataAtivacao) {
  const ano = dataAtivacao.getFullYear();
  const mes = dataAtivacao.getMonth();

  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const diaAtivacao = dataAtivacao.getDate();

  const diasCobrados = diasNoMes - diaAtivacao + 1;

  const valorProporcional = (
    valorMensal * diasCobrados / diasNoMes
  );

  return Number(valorProporcional.toFixed(2));
}

// Todas as rotas exigem autenticação e perfil ALUNO
router.use(authMiddleware, autorizarPerfil("ALUNO"));

// Registrar compra inicial do aluno
router.post("/", async (req, res) => {
    let client;
    let transacaoIniciada = false;

    try {
        client = await pool.connect();

        await client.query("BEGIN");
        transacaoIniciada = true;

        // Bloquear e verificar o cadastro durante a criação do checkout
        const cadastroBloqueado = await client.query(
            `SELECT id
            FROM cadastro
            WHERE id = $1
            FOR UPDATE`,
            [req.usuario.id]
        );

        if (cadastroBloqueado.rows.length === 0) {
            await client.query("ROLLBACK");
            transacaoIniciada = false;

            return res.status(404).json({
                mensagem: "Cadastro do aluno não encontrado."
            });
        }

        // Verificar se o aluno já possui assinatura ativa ou pendente
        const assinaturaExistente = await client.query(
            `SELECT id, status
            FROM assinaturas
            WHERE fk_id_cadastro = $1
                AND status IN ('ATIVA', 'PENDENTE', 'SUSPENSA')
            LIMIT 1`,
            [req.usuario.id]
        );

        if (assinaturaExistente.rows.length > 0) {
            await client.query("ROLLBACK");
            transacaoIniciada = false;

            return res.status(409).json({
                mensagem: "Você já possui uma assinatura registrada. Entre em contato com a administração."
            });
        }

        // Cancelar checkouts expirados e seus pagamentos pendentes
        await client.query(
            `UPDATE pagamentos
            SET status = 'CANCELADO'
            WHERE fk_id_compra IN (
                SELECT id
                FROM compras
                WHERE fk_id_cadastro = $1
                    AND status = 'AGUARDANDO_PAGAMENTO'
                    AND data_expiracao <= CURRENT_TIMESTAMP
            )
            AND status = 'PENDENTE'`,
            [req.usuario.id]
        );

        await client.query(
            `UPDATE compras
            SET status = 'CANCELADA'
            WHERE fk_id_cadastro = $1
                AND status = 'AGUARDANDO_PAGAMENTO'
                AND data_expiracao <= CURRENT_TIMESTAMP`,
            [req.usuario.id]
        );

        // Verificar se o aluno já possui um checkout aguardando pagamento
        const compraPendente = await client.query(
            `SELECT id, data_expiracao
            FROM compras
            WHERE fk_id_cadastro = $1
                AND status = 'AGUARDANDO_PAGAMENTO'
                AND data_expiracao > CURRENT_TIMESTAMP
            LIMIT 1`,
            [req.usuario.id]
        );

        if (compraPendente.rows.length > 0) {
            await client.query("ROLLBACK");
            transacaoIniciada = false;

            return res.status(409).json({
                mensagem: "Você já possui um checkout aguardando pagamento. Finalize o pagamento ou aguarde a expiração para iniciar uma nova compra."
            });
        }

        const { planoId, adicionalId, metodo } = req.body;

        // Validar o ID do plano
        if (!Number.isInteger(planoId) || planoId <= 0) {
            await client.query("ROLLBACK");
            transacaoIniciada = false;

            return res.status(400).json({
                mensagem: "Selecione um plano válido."
            });
        }

        // Validar o ID do adicional, quando informado
        if (
            adicionalId !== undefined &&
            adicionalId !== null &&
            (!Number.isInteger(adicionalId) || adicionalId <= 0)
        ) {
            await client.query("ROLLBACK");
            transacaoIniciada = false;

            return res.status(400).json({
                mensagem: "Selecione um adicional válido."
            });
        }

        // Buscar plano ativo no banco de dados
        const planoResultado = await client.query(
            `SELECT id, nome, preco_mensal, fidelidade_meses
            FROM planos
            WHERE id = $1
            AND ativo = TRUE`,
            [planoId]
        );

        if (planoResultado.rows.length === 0) {
            await client.query("ROLLBACK");
            transacaoIniciada = false;

            return res.status(404).json({
                mensagem: "Plano não encontrado ou indisponível."
            });
        }

        const plano = planoResultado.rows[0];

        // Buscar adicional ativo no banco de dados, quando selecionado
        let adicional = null;

        if (adicionalId !== undefined && adicionalId !== null) {
            const adicionalResultado = await client.query(
                `SELECT id, nome, preco_mensal
                FROM adicionais
                WHERE id = $1
                    AND ativo = TRUE`,
                [adicionalId]
            );

            if (adicionalResultado.rows.length === 0) {
                await client.query("ROLLBACK");
                transacaoIniciada = false;

                return res.status(404).json({
                    mensagem: "Adicional não encontrado ou indisponível."
                });
            }

            adicional = adicionalResultado.rows[0];
        }

        // Calcular o valor mensal do plano + adicional
        const valorPlano = Number(plano.preco_mensal);
        const valorAdicional = adicional
            ? Number(adicional.preco_mensal)
            : 0;

        const valorMensal = Number(
            (valorPlano + valorAdicional).toFixed(2)
        );

        // Validar o valor mensal
        if (!Number.isFinite(valorMensal) || valorMensal <= 0) {
            await client.query("ROLLBACK");
            transacaoIniciada = false;

            return res.status(400).json({
                mensagem: "Não foi possível calcular o valor da assinatura."
            });
        }

        // Definir data de referência do checkout
        const dataCheckout = new Date();

        const valorInicial = calcularValorProporcional(
            valorMensal,
            dataCheckout
        );

        // Validar o valor inicial
        if (!Number.isFinite(valorInicial) || valorInicial <= 0) {
            await client.query("ROLLBACK");
            transacaoIniciada = false;

            return res.status(400).json({
                mensagem: "Não foi possível calcular o valor inicial do checkout."
            });
        }

        // Validar o método de pagamento
        const metodoNormalizado =
            typeof metodo === "string" ? metodo.trim().toUpperCase() : "";

        const metodosPermitidos = ["PIX", "CARTAO", "BOLETO"];

        if (!metodosPermitidos.includes(metodoNormalizado)) {
            await client.query("ROLLBACK");
            transacaoIniciada = false;

            return res.status(400).json({
                mensagem: "Selecione um método de pagamento válido."
            });
        }

        // Definir validade do checkout conforme o método de pagamento
        const horasValidade = metodoNormalizado === "BOLETO" ? 72 : 24;

        const dataExpiracao = new Date(
            dataCheckout.getTime() + horasValidade * 60 * 60 * 1000
        );

        // Gerar referência única para identificar o pagamento
        const referenciaPagamento = crypto.randomUUID();
        
        // Registrar compra inicial
        const compraResultado = await client.query(
            `INSERT INTO compras (
                fk_id_cadastro,
                valor_total,
                status,
                data_expiracao
            )
            VALUES ($1, $2, 'AGUARDANDO_PAGAMENTO', $3)
            RETURNING id, valor_total, status, data_expiracao`,
            [
                req.usuario.id,
                valorInicial,
                dataExpiracao
            ]
        );

        const compra = compraResultado.rows[0];

        // Registrar o plano na compra
        await client.query(
            `INSERT INTO itens_compra (
                fk_id_compra,
                fk_id_plano,
                tipo,
                nome_item,
                quantidade,
                preco_unitario
            )
            VALUES ($1, $2, 'PLANO', $3, 1, $4)`,
            [
                compra.id,
                plano.id,
                plano.nome,
                valorPlano
            ]
        );

        // Registrar adicional na compra, quando selecionado
        if (adicional) {
            await client.query(
                `INSERT INTO itens_compra (
                    fk_id_compra,
                    fk_id_adicional,
                    tipo,
                    nome_item,
                    quantidade,
                    preco_unitario
                )
                VALUES ($1, $2, 'ADICIONAL', $3, 1, $4)`,
                [
                    compra.id,
                    adicional.id,
                    adicional.nome,
                    valorAdicional
                ]
            );
        }

        // Registrar pagamento inicial
        await client.query(
            `INSERT INTO pagamentos (
                fk_id_compra,
                metodo,
                valor,
                status,
                referencia
            )
            VALUES ($1, $2, $3, 'PENDENTE', $4)`,
            [
                compra.id,
                metodoNormalizado,
                valorInicial,
                referenciaPagamento
            ]
        );

        // Confirmar todos os registros da compra
        await client.query("COMMIT");
        transacaoIniciada = false;

        return res.status(201).json({
            mensagem: "Compra registrada e aguardando confirmação do pagamento.",
            compra: {
                id: compra.id,
                valor: Number(compra.valor_total),
                status: compra.status,
                dataExpiracao: compra.data_expiracao
            },
            pagamento: {
                referencia: referenciaPagamento,
                metodo: metodoNormalizado,
                valor: valorInicial,
                status: "PENDENTE"
            }
        });

    } catch (error) {
        if (client && transacaoIniciada) {
            try {
                await client.query("ROLLBACK");
                transacaoIniciada = false;
            } catch (rollbackError) {
                console.error("Erro ao desfazer transação:", rollbackError);
            }
        }

        console.error("Erro ao validar checkout:", error);

        return res.status(500).json({
            mensagem: "Erro interno ao processar o checkout."
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});

module.exports = router;
