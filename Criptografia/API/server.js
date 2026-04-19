const express = require("express"); // Estamos importando a biblioteca express de forma REQUERIDA
const mysql = require("mysql2/promise"); // Estamos chamando nossa biblioteca mysql2 com promise
const bcrypt = require("bcrypt"); // Estamos importando nossa biblioteca bcrypt
const cors = require("cors") // Aqui importamos o cors
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const dbconfig = { // Conexão com banco de dados
    host: process.env.DB_HOST, // host: <-- essa tag é padrão, assim como as outras  
    user: process.env.DB_USER, // DB_USER pode ser qualquer nome que vc quiser
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
};

app.get("/", (req, res) => { // essa linha é uma sintaxe obrigatoria pra passar um parametro e obter uma resposta
    res.send("API FUNCIONANDO")
});

app.post("/registrar", async (req, res) => {
    let connection;

    try {
        const { Nome, Email, Senha } = req.body;

        //validação
        if (!Nome || !Email || !Senha) {
            return res.status(400).json({
                err: "Nome, email ou senha são obrigatorios."
            });
        }

        // Conecta ao banco de dados pela biblioteca mysql e as configurações do dbconfig
        connection = await mysql.createConnection(dbconfig);

        // Estamos verificando se já existe usuário com este email.
        const [usuarioExistente] = await connection.execute("SELECT ID FROM tbusuario WHERE Email = ?", [Email]);

        // Estamos verificando se o email já esta cadastrado
        if (usuarioExistente.length > 0) {
            return res.status(409).json({
                erro: "Este email já está cadastrado"
            })
        }

        const saltRounds = 10; // é utilizado pra criptografar e na frente o tanto de vezes que ele vai criptografar
        const SenhaCriptografada = await bcrypt.hash(Senha, saltRounds) // 

        const [resultado] = await connection.execute("INSERT INTO tbusuario (Nome, Senha, Email) VALUES (?, ?, ?)",
            [Nome, SenhaCriptografada, Email]
        );

        return res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            tbusuario: {
                ID: resultado.insertId,
                Nome,
                Email
            }
        });
    } catch (error) {
        console.error("Erro ao registrar usuario:", error);
        return res.status(500).json({
            erro: "Erro interno do servidor."
        });
    } finally {
        if (connection) {
            await connection.end();
        }
    }
})

app.post("/login", async (req, res) => {
    let connection

    try {
        const { Email, Senha } = req.body // body é o corpo do json, aqui ele esta criando um json com Email e Senha

        // Validação
        if (!Email || !Senha) {
            return res.status(400).json({
                erro: "Email e Senha são obrigatorios"
            });
        }

        // Conexão com o banco de dados
        connection = await mysql.createConnection(dbconfig)

        // Busca o usuario pelo email
        const [usuarios] = await connection.execute("SELECT * FROM tbusuario WHERE Email = ?", [Email])

        // Se não encontrou usuario
        if (usuarios.length === 0) {
            return res.status(401).json({
                erro: "Email ou senha invalidos"
            });
        }
        const usuario = usuarios[0];

        // Compare senha digitada com hash salvo
        const senhaCorreta = await bcrypt.compare(Senha, usuario.Senha);

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "Email ou senha incorretos"
            });
        }

        // Sucesso
        return res.status(200).json({
            mesagem: "Login efetuado com sucesso!",
            usuario: {
                ID: usuario.ID,
                Nome: usuario.Nome,
                Email: usuario.Email
            }
        });

    }catch (error) {
        console.error("Erro ao fazer login", error)
    } finally {
        if (connection) {
            await connection.end()
        }
    }
});

// Aonde vai abrir a porta para a interação com servidor
app.listen(process.env.PORT, () => {
    console.log(`Servidor rodando em http://localhost:${process.env.PORT}`);
});