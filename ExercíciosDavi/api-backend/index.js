const express = require("express");

const cors = require("cors");

const db = require("./src/db");

const app = express();

app.use(cors());
app.use(express.json());

/////////////////////////////////////////////////////////////////////

// Teste de vida da API
app.get("/", (req, res) => res.json({ok: true, msg: "VIVO" })
); 

/////////////////////////////////////////////////////////////////////

// Iniciando o Servidor
app.listen(6969, () =>
    console.log("API esta rodando em http://localhost:6969")
);

/////////////////////////////////////////////////////////////////////

// METODO GET 1° TODOS
app.get("/usuarios", async (req, res) => {

    try {
        const [rows] = await db.query("select * from tbusuario");
        res.json(rows);

    } catch (err) {

        res.status(500).json({
            erro: "ERRO AO LISTAR USUARIOS",
            detalhe: err.message
        });
    }
});

/////////////////////////////////////////////////////////////////////

// METODO GET 2° POR ID
app.get("/usuarios/id", async (req, res) => {
    
    try{
        const { id } = req.params
        const [rows] = await db.query("SELECT * FROM tbusuario WHERE id = ?;", [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                erro: "USUARIO ABDUSIDO" // Erro de not found
            });
        }
        res.json(rows[0]);

    } catch (err) {

        res.status(500).json({
            erro: "Erro ao buscar usuario",// Erro do servidor ou banco
            detalhe: err.message
        })
    }
});

/////////////////////////////////////////////////////////////////////

// METODO POST 1° Criando Registro Usuario
app.post("/usuarios", async (req, res) => {
    try{

        const {Nome, Email, Contato, Senha} = req.body;

        if (!Nome || !Email || !Contato || !Senha) {
            return res.status(400).json({
                erro: "À algo faltando, por favor verifique"
            });
        }

        const [result] = await db.query("INSERT INTO tbusuario (Nome, Email, Contato, Senha) VALUES (?, ?, ?, ?)",
        [Nome, Email, Contato, Senha]);

        res.status(201).json({
            mensagem: "Usuario criado com susexo",
            id: result.insertId
        });
    } catch (err) {
        res.status(500).json({
            erro: "ERRO CATASTROFICO",
            detalhe: err.message
        })
    }
})

/////////////////////////////////////////////////////////////////////

app.post("/drogas", async (req, res) =>{
    try {

        const {Nome, Tipo, Validade} = req.body;

        if (!Nome || !Tipo || !Validade) {
            return res.status(400).json({
                erro: "Nome ou Tipo faltando"
            });
        }

        const [result] = await db.query("INSERT INTO tbdrogas (Nome, Tipo, Validade) VALUES (?, ?, ?);",
        [Nome, Tipo, Validade]);

        res.status(201).json({
            mensagem: "Droga criada com susexo",
            id: result.insertId
        });
    } catch (err) {
        res.status(500).json({
            erron: "Algo de errado não esta certo",
            detalhe: err.message
        })
    } 
});

/////////////////////////////////////////////////////////////////////

app.put("/usuarios/:id", async (req, res) => {
    try{
        const { id } = req.params;

        const {Nome, Email, Contato, Senha} = req.body;

        if(!Nome || !Email || !Contato || !Senha) {
            return res.status(400).json({
                erro: "Todos os campos são obrigatorios, favor preencher!"
            });
        }

        const [result] = await db.query("UPDATE tbusuario SET Nome = ?, Email = ?, Contato = ?, Senha = ? WHERE id = ?",
            [Nome, Email, Contato, Senha, id]
        );

        if (result.affectedRows === 0){
            return res.status(404).json({
                erro: "Usuario não encontrado!"
            });
        }

        res.json({
            mensage: "Usuario atualizado!"
        });
    } catch (err) {
        res.status(500).json({
            erro: "Erro ao atualizar usuario",
            detalhe: err.mensage
        })
    }
});

app.put("/drogas/:id", async(req, res) => {
    try{
        const { id } = req.params;

        const {Nome, Tipo, Validade} = req.body;

        if(!Nome || !Tipo || !Validade) {
            return res.status(400).json({
                erro: "Todos os campos são obrigatorios, favor preencher!"
            });
        }

        const [result] = await db.query("UPDATE tbdrogas SET Nome = ?, Tipo = ?, Validade = ? WHERE id = ?",
            [Nome, Tipo, Validade, id]
        );

        if (result.affectedRows === 0){
            return res.status(404).json({
                erro: "Droga não encontrada"
            });
        }

        res.json({
            mensage: "Droga atualizada!"
        });
    } catch (err) {
        res.status(500).json({
            erro: "Erro ao atualizar a droga",
            detalhe: err.message
        })
    }
});

/////////////////////////////////////////////////////////////////////

app.delete("/usuarios/:id", async (req, res) => {
    try {

        const {id} = req.params;

        const [result] = await db.query("DELETE FROM tbusuario WHERE id = ?", [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                erro: "Usuario não encontrado"
            });
        }

        res.json({
            mensage: "Usuario deletado com sucesso"
        });
    } catch (err) {
        res.status(500).json({
            erro: "Erro ao deletar usuario",
            detalhe: err.message
        })
    }
});

app.delete("/drogas/:id", async (req, res) => {
    try {

        const {id} = req.params;
        
        const [result] = await db.query("DELETE FROM tbdrogas WHERE id = ?", [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                erro: "Droga não encontrada"
            });
        }

        res.json({
            mensage: "Droga deletada com sucesso"
        });
    } catch (err) {
        res.status(500).json ({
            erro: "Erro ao deletar a droga",
            detalhe: err.message
        })
    }
})