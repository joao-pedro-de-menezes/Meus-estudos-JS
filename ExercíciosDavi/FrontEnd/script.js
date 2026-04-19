const URL_BASE = "http://localhost:6969";
let modoAtual = 'usuarios';
let idSendoEditado = null;

// Inicialização
window.onload = () => {
    verificarStatus();
    changeSection('usuarios');
};

// Verifica se a API está online
async function verificarStatus() {
    try {
        const res = await fetch(`${URL_BASE}/`);
        const data = await res.json();
        if(data.ok) {
            document.getElementById('status-text').innerText = "SISTEMA ONLINE";
            document.getElementById('status-dot').style.background = "#00ff88";
            document.getElementById('status-dot').style.boxShadow = "0 0 10px #00ff88";
        }
    } catch {
        document.getElementById('status-text').innerText = "OFFLINE";
        document.getElementById('status-dot').style.background = "#ff3333";
        document.getElementById('status-dot').style.boxShadow = "0 0 10px #ff3333";
    }
}

// Alterna entre Usuários e Medicamentos
function changeSection(secao) {
    modoAtual = secao;
    idSendoEditado = null; // Reseta edição ao mudar de aba
    
    // Atualiza UI dos botões
    document.getElementById('btn-usuarios').classList.toggle('active', secao === 'usuarios');
    document.getElementById('btn-drogas').classList.toggle('active', secao === 'drogas');
    document.getElementById('main-title').innerText = secao === 'usuarios' ? 'Gestão de Usuários' : 'Controle de Medicamentos';
    
    // Reseta o botão de envio
    const btnSubmit = document.querySelector('.btn-submit');
    btnSubmit.innerText = "Confirmar Registro";
    btnSubmit.style.background = "var(--gradient)";

    renderForm();
    renderHeader();
    carregarDados();
}

// Renderiza os campos do formulário dinamicamente
function renderForm() {
    const container = document.getElementById('form-fields');
    if(modoAtual === 'usuarios') {
        container.innerHTML = `
            <input type="text" id="Nome" placeholder="Nome Completo" required>
            <input type="email" id="Email" placeholder="E-mail" required>
            <input type="text" id="Contato" placeholder="Contato" required>
            <input type="password" id="Senha" placeholder="Senha" required>
        `;
    } else {
        container.innerHTML = `
            <input type="text" id="Nome" placeholder="Nome do Produto" required>
            <input type="text" id="Tipo" placeholder="Tipo (Ex: Analgésico)" required>
            <input type="date" id="Validade" required>
        `;
    }
}

// Atualiza o cabeçalho da tabela
function renderHeader() {
    const head = document.getElementById('table-header');
    head.innerHTML = modoAtual === 'usuarios' 
        ? '<th>ID</th><th>Nome</th><th>Email</th><th>Contato</th><th>Ações</th>' 
        : '<th>ID</th><th>Nome</th><th>Tipo</th><th>Validade</th><th>Ações</th>';
}

// Busca dados no Backend
async function carregarDados() {
    try {
        const res = await fetch(`${URL_BASE}/${modoAtual}`);
        const dados = await res.json();
        const corpo = document.getElementById('data-list');
        corpo.innerHTML = "";

        dados.forEach(item => {
            const idReal = item.id || item.ID; 
            const tr = document.createElement('tr');
            
            // Criamos o botão de edição de forma segura
            const btnEdit = document.createElement('button');
            btnEdit.className = "btn-edit";
            btnEdit.innerHTML = '<i class="fas fa-edit"></i>';
            btnEdit.style.cssText = "color: #9d50bb; background: none; border: none; cursor:pointer; margin-right: 10px;";
            btnEdit.onclick = () => prepararEdicao(item);

            if(modoAtual === 'usuarios') {
                tr.innerHTML = `
                    <td>#${idReal}</td>
                    <td class="nome-item">${item.Nome}</td>
                    <td>${item.Email}</td>
                    <td>${item.Contato}</td>
                    <td id="acoes-${idReal}"></td>
                `;
            } else {
                tr.innerHTML = `
                    <td>#${idReal}</td>
                    <td class="nome-item">${item.Nome}</td>
                    <td><span class="badge" style="background: rgba(255,0,128,0.2); padding: 4px 8px; border-radius: 5px; color: #ff0080;">${item.Tipo}</span></td>
                    <td>${new Date(item.Validade).toLocaleDateString('pt-BR')}</td>
                    <td id="acoes-${idReal}"></td>
                `;
            }
            corpo.appendChild(tr);
            
            // Adiciona botões na célula de ações
            const tdAcoes = document.getElementById(`acoes-${idReal}`);
            tdAcoes.appendChild(btnEdit);
            tdAcoes.innerHTML += `<button onclick="deletar(${idReal})" class="btn-action" style="background:none; border:none; color:#ff4b2b; cursor:pointer;"><i class="fas fa-trash"></i></button>`;
        });
        
        atualizarContadores();
    } catch (err) {
        console.error("Erro ao carregar:", err);
    }
}

// Atualiza os números no Dashboard
async function atualizarContadores() {
    try {
        const resU = await fetch(`${URL_BASE}/usuarios`);
        const users = await resU.json();
        document.getElementById('count-usuarios').innerText = users.length;

        const resD = await fetch(`${URL_BASE}/drogas`);
        const drugs = await resD.json();
        document.getElementById('count-drogas').innerText = drugs.length;
    } catch (err) {
        console.error("Erro ao contar registros", err);
    }
}

// Prepara o formulário para edição
function prepararEdicao(item) {
    idSendoEditado = item.id || item.ID;
    const btnSubmit = document.querySelector('.btn-submit');
    btnSubmit.innerText = "Atualizar Registro";
    btnSubmit.style.background = "#ff9800"; // Laranja para indicar edição

    if(modoAtual === 'usuarios') {
        document.getElementById('Nome').value = item.Nome;
        document.getElementById('Email').value = item.Email;
        document.getElementById('Contato').value = item.Contato;
        document.getElementById('Senha').value = item.Senha;
    } else {
        document.getElementById('Nome').value = item.Nome;
        document.getElementById('Tipo').value = item.Tipo;
        // Formata data para o input (YYYY-MM-DD)
        document.getElementById('Validade').value = item.Validade.split('T')[0];
    }
    // Rola para o topo do formulário
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

// Salvar ou Atualizar (POST ou PUT)
document.getElementById('data-form').onsubmit = async (e) => {
    e.preventDefault();
    const payload = {};
    const inputs = document.querySelectorAll('#form-fields input');
    
    // Monta o objeto automaticamente baseado nos IDs dos inputs
    inputs.forEach(i => payload[i.id] = i.value);

    const metodo = idSendoEditado ? 'PUT' : 'POST';
    const url = idSendoEditado ? `${URL_BASE}/${modoAtual}/${idSendoEditado}` : `${URL_BASE}/${modoAtual}`;

    try {
        const res = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if(res.ok) {
            alert(idSendoEditado ? "Atualizado com sucesso!" : "Cadastrado com sucesso!");
            idSendoEditado = null;
            document.querySelector('.btn-submit').innerText = "Confirmar Registro";
            document.querySelector('.btn-submit').style.background = "var(--gradient)";
            e.target.reset();
            carregarDados();
        } else {
            const erro = await res.json();
            alert("Erro: " + (erro.erro || "Falha na operação"));
        }
    } catch (err) {
        alert("Erro de conexão com o servidor");
    }
};

// Deletar Registro
async function deletar(id) {
    if(!confirm(`Tem certeza que deseja excluir o registro #${id}?`)) return;
    try {
        const res = await fetch(`${URL_BASE}/${modoAtual}/${id}`, { method: 'DELETE' });
        if(res.ok) {
            carregarDados();
        } else {
            alert("Erro ao excluir registro.");
        }
    } catch (err) {
        console.error("Erro ao deletar:", err);
    }
}

// Filtro de Busca
function filtrarTabela() {
    const termo = document.getElementById('input-busca').value.toLowerCase();
    const linhas = document.querySelectorAll('#data-list tr');
    
    linhas.forEach(linha => {
        const nomeElemento = linha.querySelector('.nome-item');
        if (nomeElemento) {
            const nome = nomeElemento.innerText.toLowerCase();
            linha.style.display = nome.includes(termo) ? "" : "none";
        }
    });
}