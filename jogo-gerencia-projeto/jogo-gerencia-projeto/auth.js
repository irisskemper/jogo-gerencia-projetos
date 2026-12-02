
// Usuários fictícios para testar o sistema
const usuarios = [
    {
        matricula: "2026001",
        senha: "1234",
        nome: "Ana Silva",
        turma: "5º Ano",
        faixaEtaria: "10 anos",
        perfil: "aluno"
    },
    {
        matricula: "2026002",
        senha: "5678",
        nome: "Pedro Santos",
        turma: "7º Ano",
        faixaEtaria: "13 anos",
        perfil: "aluno"
    },
    {
        matricula: "PROF001",
        senha: "1234",
        nome: "Maria Oliveira",
        perfil: "professor"
    }
];

const formulario = document.getElementById("loginForm");

if (formulario) {
    formulario.addEventListener("submit", function(event) {
        event.preventDefault();

        const matricula = document.getElementById("matricula").value.trim();
        const senha = document.getElementById("senha").value.trim();
        const mensagem = document.getElementById("mensagemErro");

        const usuarioEncontrado = usuarios.find(function(usuario) {
            return usuario.matricula === matricula &&
                   usuario.senha === senha;
        });

        if (usuarioEncontrado) {
            // Guarda os dados do usuário durante a sessão
            sessionStorage.setItem(
                "usuarioLogado",
                JSON.stringify(usuarioEncontrado)
            );

            if (usuarioEncontrado.perfil === "aluno") {
                // Mantém compatibilidade com a página de aluno
                sessionStorage.setItem(
                    "alunoLogado",
                    JSON.stringify(usuarioEncontrado)
                );

                window.location.href = "aluno.html";

            } else if (usuarioEncontrado.perfil === "professor") {
                window.location.href = "admin.html";
            }

        } else {
            mensagem.textContent = "Matrícula ou senha incorreta.";
        }
    });
}