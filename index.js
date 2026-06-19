const express = require('express')
const cors = require('cors')
const { pool } = require('./config')

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended:false}));
app.use(cors());

app.listen(process.env.PORT || 3002, () => {
    console.log('Servidor da API rodando....')
})

const getVinhos = async (request, response) => {
    try {    
        const { rows } = await pool.query(`SELECT id, nome, tipo, safra, preco, quantidade_estoque 
            FROM vinhos ORDER BY id`);
        return response.status(200).json(rows);        
    } catch (err) {
        return response.status(400).json({
            status: 'error',
            message: 'Erro ao consultar os vinhos: ' + err
        })
    }
}

const addVinho = async (request, response) => {
    try {
        const { nome, tipo, safra, preco, quantidade_estoque } = request.body;
        const results = await pool.query(`INSERT INTO vinhos (nome, tipo, safra, preco, quantidade_estoque) 
            VALUES ($1, $2, $3, $4, $5) 
            RETURNING id, nome, tipo, safra, preco, quantidade_estoque`, 
            [nome, tipo, safra, preco, quantidade_estoque]);
        
        return response.status(200).json({
            status: "success", 
            message: "Vinho cadastrado com sucesso",
            objeto: results.rows[0]
        });
    } catch (err) {
        return response.status(400).json({ status: 'error', message: err });
    }
}

const updateVinho = async (request, response) => {
    try {
        const { id, nome, tipo, safra, preco, quantidade_estoque } = request.body;
        const results = await pool.query(`UPDATE vinhos SET nome=$1, tipo=$2, safra=$3, preco=$4, quantidade_estoque=$5 
            WHERE id=$6 RETURNING id, nome, tipo, safra, preco, quantidade_estoque`,
            [nome, tipo, safra, preco, quantidade_estoque, id]);
        
        if (results.rowCount == 0) {
            return response.status(400).json({
                status: 'error',
                message: `Nenhum registro encontrado com o código ${id} para ser alterado`
            });
        } else {
            return response.status(200).json({
                status: "success", 
                message: "Vinho atualizado com sucesso",
                objeto: results.rows[0]
            });
        }
    } catch (err) {
        return response.status(400).json({ status: 'error', message: err });
    }
}

const deleteVinho = async (request, response) => {
    const id = request.params.id;
    try {
        const results = await pool.query(`DELETE FROM vinhos WHERE id = $1`, [id]);
        if (results.rowCount == 0) {
            return response.status(400).json({
                status: 'error',
                message: `Nenhum registro encontrado com o código ${id} para ser removido`
            });
        } else {
            return response.status(200).json({
                status: "success", 
                message: "Vinho removido com sucesso"
            });
        }
    } catch (err) {
        return response.status(400).json({ status: 'error', message: err });
    }
}

const getVinhoPorId = async (request, response) => {
    const id = request.params.id;
    try {
        const results = await pool.query(`SELECT id, nome, tipo, safra, preco, quantidade_estoque 
            FROM vinhos WHERE id = $1`, [id]);
        if (results.rowCount == 0) {
            return response.status(400).json({
                status: 'error',
                message: `Nenhum registro encontrado com o código ${id}`
            });
        } else {
            const vinho = results.rows[0];
            return response.status(200).json(vinho);
        }
    } catch (err) {
        return response.status(400).json({ status: 'error', message: err });
    }
}

app.route('/vinhos')
   .get(getVinhos)
   .post(addVinho)
   .put(updateVinho);

app.route('/vinhos/:id')
   .get(getVinhoPorId)
   .delete(deleteVinho);