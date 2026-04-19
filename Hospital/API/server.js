const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
const cors = require("cors");
const { Server } = require("node:http");
require("dotenv").config();


const app = express();
app.use(cors());
app.use(express.json());

const dbconfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,  
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
};

app.listen(process.env.PORT, () => {
    console.log(`Servidor rodando em http://localhost:${process.env.PORT}`);
})

// Metodo Get \\
app.get("/", (req, res) => {

    res.send("API VIVA")
});

// Metodo Get listar medicos \\


// Metodo Post registro \\
app.post("/registrar", async (req, res) => {
    let connection;

    try {
        const { Nome, Cargo, Email,  Senha, confirmaSenha } = req.body;

        if (!Nome || !Cargo ||  !Email || !Senha || !confirmaSenha) {
            return res.status(400).json({
                err: "Favor preencher todos os campos!"
            });
        }

        if (Senha !== confirmaSenha) {
            return res.status(400).json({
                err: "Senhas digitadas não coincidem"
            });
        }

        connection = await mysql.createConnection(dbconfig);

        const [UsuarioExistente] = await connection.execute("SELECT Id FROM tbmedicos WHERE Email = ?", [Email]);

        if (UsuarioExistente.length > 0) { // veja isso depois
            return res.status(409).json({
                err: "Este email já está cadastrado, tente outro!"
            });
        }

        const saltRounds = 10;
        const SenhaCriptografada = await bcrypt.hash(Senha, saltRounds)

        const [resultado]  = await connection.execute("INSERT INTO tbmedicos (Nome, Cargo, Email, Senha) VALUES (?, ?, ?, ?)", [Nome, Cargo, Email, SenhaCriptografada]);

        return res.status(201).json({
            mensagem: "Médico cadastrado com sucesso",
            tbmedico: {
                Id: resultado.insertId,
                Nome,
                Cargo,
                Email
            }
        });
    } catch (err) {
        console.error("Erro ao registrar o médico:", err);
        return res.status(500).json({
            err: "Erro interno do servidor"
        });
    } finally {
        if (connection) {
            await connection.end();
        }
    }
})

// Metodo Post login \\
app.post("/login", async (req, res) =>{
    let connection

    try {
        const { Email, Senha } = req.body

        if (!Email || !Senha) {
            return res.status(400).json({
                err: "Favor preencher os campos faltantes"
            });
        }

        connection = await mysql.createConnection(dbconfig)

        const [medicos] = await connection.execute("SELECT * FROM tbmedicos WHERE Email = ?", [Email])

        if (medicos.length === 0) {
            return res.status(401).json({
                err: "Email ou senha invalidos"
            });
        }

        const medico = medicos[0];

        const SenhaCorreta = await bcrypt.compare(Senha, medico.Senha)

        if (!SenhaCorreta) {
            return res.status(401).json({
                err: "Campos incorretos"
            });
        }

        return res.status(200).json({
            mensagem: `Bem-Vindo(a) ${medico.Nome}`,
            medico: {
                Id: medico.Id,
                Nome: medico.Nome,
                Email: medico.Email
            }
        });

    }catch (err) {
        console.error("Erro ao fazer login", err)
        return res.status(500).json({
            err: "Erro interno no servidor"
        });
    } finally {
        if (connection) {
            await connection.end()
        }
    }
});

app.put("/medicos/:id", async (req, res) => {
    try{
       const { id } = req.params;

        const {Nome, Cargo, Email, Senha} = req.body

        if(!(Nome || Cargo || Email || Senha)){
            return res.status(400).json({
                erro: "Para atualizar preencha todos os campos"
            });
        }

        
    }catch{

    }
})