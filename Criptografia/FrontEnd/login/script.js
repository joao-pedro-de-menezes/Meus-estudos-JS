const API_URL = "http://localhost:3000";

async function login() {
    const Email = document.getElementById("Email").value;
    const Senha = document.getElementById("Senha").value;

    // Validação
    if (!Email || !Senha) {
        // alert(mostrarResposta("Preencha todos os campos"))      
        // OU
        mostrarResposta("Preencha o Email ou Senha")

        return;
    }
    
    try {
        
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify({ Email, Senha })
            
        });
        
        const data = await response.json();

        
        mostrarResposta(data);
        
        document.getElementById("Email").value = "";
        document.getElementById("Senha").value = "";


    } catch (error) {
        mostrarResposta("Erro ao conectar com a API")
    }

    function mostrarResposta(msg) {
        const resposta = document.getElementById("resposta");

        if (!resposta) {
            alert(JSON.stringify(msg, null, 2)) // Erro

        } else {
            resposta.innerText = msg.mensagem || msg.erro || "Erro desconhecido" //Se a resposta estiver certa
        }
    }
} 