const API_URL = "http://localhost:3000";

async function login() {
    const Email = document.getElementById("Email").value
    const Senha = document.getElementById("Senha").value

    if (!Email || !Senha) {
        mostrarResposta("Favor preencher todos os campos")
        return;
    }

    try {

        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify({Email, Senha})

        });

        const data = await response.json();

        mostrarResposta(data);

        document.getElementById("Email").value = "";
        document.getElementById("Senha").value = "";

     }catch (error) {
        mostrarResposta("Erro ao conectar com a API")
     }

     function mostrarResposta(msg) {
        const resposta = document.getElementById("resposta")

        if (!resposta) {
            alert(JSON.stringify(msg, null, 2))

        } else {
            resposta.innerText = msg.mensagem || msg.erro || "Erro desconhecido"
        }
     }
}