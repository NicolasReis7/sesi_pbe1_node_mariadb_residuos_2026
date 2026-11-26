const db = require('../db');

exports.listar = (req, res) => {
    const sql = `
        SELECT ocorrencia.*, usuario.nome AS nomeUsuario
        FROM ocorrencia
        INNER JOIN usuario ON ocorrencia.usuarioId = usuario.id
    `;

    db.query(sql, (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao listar ocorrências' });
        }

        res.json(resultado);
    });
};

exports.buscar = (req, res) => {
    const sql = 'SELECT * FROM ocorrencia WHERE id = ?';

    db.query(sql, [req.params.id], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao buscar ocorrência' });
        }

        if (resultado.length === 0) {
            return res.status(404).json({ mensagem: 'Ocorrência não encontrada' });
        }

        res.json(resultado[0]);
    });
};

exports.cadastrar = (req, res) => {
    const { usuarioId, local, tipoResiduo, nivelRisco, status } = req.body;

    if (!usuarioId || !local || !tipoResiduo) {
        return res.status(400).json({ mensagem: 'Preencha os campos obrigatórios' });
    }

    const sql = `
        INSERT INTO ocorrencia
        (usuarioId, local, tipoResiduo, nivelRisco, status)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [
        usuarioId,
        local,
        tipoResiduo,
        nivelRisco || 'Medio',
        status || 'Novo'
    ], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao cadastrar ocorrência' });
        }

        res.status(201).json({
            mensagem: 'Ocorrência cadastrada com sucesso',
            id: resultado.insertId
        });
    });
};

exports.alterar = (req, res) => {
    const { usuarioId, local, tipoResiduo, nivelRisco, status } = req.body;

    if (!usuarioId || !local || !tipoResiduo || !nivelRisco || !status) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos' });
    }

    const sql = `
        UPDATE ocorrencia
        SET usuarioId = ?, local = ?, tipoResiduo = ?, nivelRisco = ?, status = ?
        WHERE id = ?
    `;

    db.query(sql, [
        usuarioId,
        local,
        tipoResiduo,
        nivelRisco,
        status,
        req.params.id
    ], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao alterar ocorrência' });
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Ocorrência não encontrada' });
        }

        res.json({ mensagem: 'Ocorrência alterada com sucesso' });
    });
};

exports.excluir = (req, res) => {
    const sql = 'DELETE FROM ocorrencia WHERE id = ?';

    db.query(sql, [req.params.id], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao excluir ocorrência' });
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Ocorrência não encontrada' });
        }

        res.json({ mensagem: 'Ocorrência excluída com sucesso' });
    });
};

exports.resumo = (req, res) => {
    const sql = `
        SELECT COUNT(*) AS totalTratados
        FROM ocorrencia
        WHERE status = 'Tratado'
    `;

    db.query(sql, (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao gerar resumo' });
        }

        res.json(resultado[0]);
    });
};