// ========================================
// MASCARAS DE INPUT
// ========================================
// Funcao generica que aplica uma mascara a um campo de texto.
// "padrao" eh uma string como "###.###.###-##" onde # representa um digito.
// A cada tecla digitada, a funcao:
//   1. Remove tudo que nao eh numero do valor digitado
//   2. Percorre o padrao caractere por caractere
//   3. Se o caractere do padrao eh #, coloca o proximo digito
//   4. Se nao eh # (ponto, traco, barra), coloca o caractere fixo
// Resultado: o usuario digita so numeros e a mascara formata automaticamente.
function aplicarMascara(input, padrao) {
    input.addEventListener('input', function () {
        // Remove tudo que nao eh digito (0-9)
        var digitos = this.value.replace(/\D/g, '');
        var resultado = '';
        var posDigito = 0;

        // Percorre cada caractere do padrao
        for (var i = 0; i < padrao.length; i++) {
            // Se ja usou todos os digitos digitados, para
            if (posDigito >= digitos.length) break;

            if (padrao[i] === '#') {
                // # = lugar de um digito, coloca o proximo digito
                resultado += digitos[posDigito];
                posDigito++;
            } else {
                // Caractere fixo (ponto, traco, barra, parentese)
                resultado += padrao[i];
            }
        }

        this.value = resultado;
    });
}

// Mascara dinamica: verifica a classe do input no momento da digitacao.
// Isso permite que a mascara mude quando a classe eh trocada (ex: CPF -> CNPJ).
function aplicarMascaraDinamica(input) {
    input.addEventListener('input', function () {
        var padrao = '';

        if (this.classList.contains('mask-cpf')) {
            padrao = '###.###.###-##';
        } else if (this.classList.contains('mask-cnpj')) {
            padrao = '##.###.###/####-##';
        } else if (this.classList.contains('mask-cep')) {
            padrao = '#####-###';
        } else if (this.classList.contains('mask-telefone')) {
            padrao = '(##) #####-####';
        }

        if (!padrao) return;

        var digitos = this.value.replace(/\D/g, '');
        var resultado = '';
        var posDigito = 0;

        for (var i = 0; i < padrao.length; i++) {
            if (posDigito >= digitos.length) break;

            if (padrao[i] === '#') {
                resultado += digitos[posDigito];
                posDigito++;
            } else {
                resultado += padrao[i];
            }
        }

        this.value = resultado;
    });
}

// ========================================
// BUSCA CEP (API ViaCEP)
// ========================================
// Modelo baseado no exemplo do proprio site viacep.com.br
// Usa getElementById para pegar cada campo pelo id.
// Quando o usuario sai do campo CEP, busca o endereco na API e preenche os campos.
function buscarCep() {
    // Pega o campo CEP pelo id
    var campoCep = document.getElementById('cep');
    if (!campoCep) return;

    campoCep.addEventListener('blur', function () {
        // Pega so os numeros
        var cep = this.value.replace(/\D/g, '');

        // CEP precisa ter 8 digitos
        if (cep.length !== 8) return;

        // Chama a API do ViaCEP
        fetch('https://viacep.com.br/ws/' + cep + '/json/')
            .then(function (resposta) { return resposta.json(); })
            .then(function (dados) {
                if (dados.erro) return;

                // Preenche cada campo pelo id
                document.getElementById('logradouro').value = dados.logradouro || '';
                document.getElementById('complemento').value = dados.complemento || '';
                document.getElementById('bairro').value = dados.bairro || '';
                document.getElementById('cidade').value = dados.localidade || '';
                document.getElementById('uf').value = dados.uf || '';
            });
    });
}

// Quando a pagina termina de carregar
document.addEventListener('DOMContentLoaded', function () {

    // Mascaras
    var inputsMascara = document.querySelectorAll('.mask-cpf, .mask-cnpj, .mask-cep, .mask-telefone');
    inputsMascara.forEach(function (input) {
        aplicarMascaraDinamica(input);
    });

    // Busca CEP
    buscarCep();

    // Botao do olhinho (telas de login/senha): troca o campo entre
    // type="password" (bolinhas) e type="text" (senha visivel)

    // Icones em SVG (desenho em linha fina). "currentColor" faz o icone
    // usar a mesma cor do texto do botao.
    var iconeOlhoAberto =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>' +
        '<circle cx="12" cy="12" r="3"/>' +
        '</svg>';
    var iconeOlhoFechado =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>' +
        '<path d="M10.73 5.08A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13.2 13.2 0 0 1-1.67 2.68"/>' +
        '<path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.39-1.61"/>' +
        '<line x1="2" y1="2" x2="22" y2="22"/>' +
        '</svg>';

    var botoesSenha = document.querySelectorAll('.btn-mostrar-senha');
    botoesSenha.forEach(function (botao) {
        // comeca mostrando o olho aberto
        botao.innerHTML = iconeOlhoAberto;

        botao.addEventListener('click', function () {
            // o campo de senha eh o "irmao" que vem antes do botao
            var campo = this.previousElementSibling;

            if (campo.type === 'password') {
                campo.type = 'text';
                this.innerHTML = iconeOlhoFechado;
                this.title = 'Esconder senha';
            } else {
                campo.type = 'password';
                this.innerHTML = iconeOlhoAberto;
                this.title = 'Mostrar senha';
            }
        });
    });
});
