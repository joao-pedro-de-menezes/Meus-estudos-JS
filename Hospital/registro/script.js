const API_URL = "http://localhost:3000";

async function registrar() {
    const Nome = document.getElementById("Nome").value;
    const Cargo = document.getElementById("Cargo").value;
    const Email = document.getElementById("Email").value;
    const Senha = document.getElementById("Senha").value;
    const confirmaSenha = document.getElementById("confirmaSenha").value;

    if (!Nome || !Cargo || !Email ||  !Senha || !confirmaSenha) {
        alert(`Favor preencher todos os campos`)
        return;
    }

    if (Senha !== confirmaSenha) {
        alert("Erro! as senhas não são iguais, por favor tente novamente.")
        return;
    }

    try {
        const response = await fetch(`${API_URL}/registrar`, {
            method: "POST",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify({ Nome, Email, Cargo, Senha, confirmaSenha })
        });

        const data = await response.json();

        mostrarResposta(data);

        document.getElementById("Nome").value = ""; // Limpa os campos após o registro
        document.getElementById("Cargo").value = "";
        document.getElementById("Email").value = "";
        document.getElementById("Senha").value = "";
        document.getElementById("confirmaSenha").value = "";


    } catch (error) {
        mostrarResposta("Erro ao conectar com a API")
    }


}

function mostrarResposta(msg) {
    const resposta = document.getElementById("resposta");

    if (resposta) {
        alert(JSON.stringify(msg, null, 2))
    } else {
        resposta.innerText = msg.mensagem || msg.erro || "Erro desconhecido"
    }
}