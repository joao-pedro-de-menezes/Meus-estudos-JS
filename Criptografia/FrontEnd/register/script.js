const API_URL = "http://localhost:3000";

async function registrar() {
    const Nome = document.getElementById("Nome").value;
    const Email = document.getElementById("Email").value;
    const Senha = document.getElementById("Senha").value;

    // Validação de preenchimento 
    if (!Nome || !Email || !Senha) {
        alert("Á campos incompletos, favor preencha!")
        return;
    }

    try {
        const response = await fetch(`${API_URL}/registrar`, {
            method: "POST",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify({ Nome, Email, Senha })
        });

        const data = await response.json();

        mostrarResposta(data);

        document.getElementById("Nome").value = ""; // Limpa campos após o registro
        document.getElementById("Email").value = "";
        document.getElementById("Senha").value = "";

    } catch (error) {
        mostrarResposta("Erro ao conectar com a API")
    }

    // Criando um metodo
    function mostrarResposta(msg) {
        const resposta = document.getElementById("resposta");

        if (!resposta) {
            alert(JSON.stringify(msg, null, 2)) // Erro

        } else {
            resposta.innerText = msg.mensagem || msg.erro || "Erro desconhecido" //Se a resposta estiver certa              
        }
    }
}