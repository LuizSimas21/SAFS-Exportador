O **`safs-exportador.js` completo** está abaixo. Os três módulos consultam o período de **01/01/1900 até a data atual**, enviam as sondas e a situação escolhidas e geram um único arquivo `.xlsx`.

A aba **Resumo** sempre aparece. Um tipo consultado sem registros aparece com total zero no Resumo. As abas de dados são criadas para os tipos selecionados que retornarem registros.

Verifiquei com respostas simuladas os filtros enviados aos três módulos, a extração de descrições e comentários completos e a abertura do Excel gerado. A validação na sua sessão do SAFS ainda está pendente.

Copie o bloco inteiro para o arquivo **`safs-exportador.js`** na raiz do repositório. Depois que o GitHub Pages publicar a atualização, recarregue a página principal do SAFS e use o favorito que você já salvou.

```javascript
(function () {
    'use strict';

    if (
        location.origin !== 'https://canalintegracao.petrobras.com.br' ||
        !location.pathname.startsWith('/app/safs/') ||
        document.getElementById('safs-exportador-btn')
    ) {
        return;
    }

    const dataInicial = '01/01/1900';
    const pastaConsultas = '/app/safs/acompanhamentos/';
    const tipos = {
        desvios: {
            nome: 'Desvios',
            caminho: 'desvioGestao/desvioGestaoConsulta.php',
            colunaId: 'id desvio'
        },
        falhas: {
            nome: 'Falhas',
            caminho: 'FalhaGestao/falhaGestaoConsulta.php',
            colunaId: 'falha'
        },
        acompanhamentos: {
            nome: 'Acompanhamentos',
            caminho: 'assuntosGestao/assuntosGestaoConsulta.php',
            colunaId: 'id assuntos'
        }
    };

    const situacoes = {
        aberto: { nome: 'Abertos', valores: ['1'] },
        concluido: { nome: 'Concluídos', valores: ['-1'] },
        todos: { nome: 'Todos', valores: ['1', '-1'] }
    };

    const botao = document.createElement('button');
    botao.id = 'safs-exportador-btn';
    botao.type = 'button';
    botao.textContent = 'Exportar Desvios, Falhas e Acompanhamentos';

    Object.assign(botao.style, {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: '999999',
        background: '#0d6efd',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        padding: '12px 16px',
        fontWeight: 'bold',
        cursor: 'pointer'
    });

    botao.addEventListener('click', abrirModal);
    document.body.appendChild(botao);

    function abrirModal() {
        if (document.getElementById('safs-modal')) {
            return;
        }

        const opcoes = document.querySelector('#sondaPesquisa')?.options ?? [];
        const sondas = Array.from(opcoes, opcao => ({
            id: opcao.value,
            nome: opcao.text.trim()
        })).filter(sonda => sonda.id && sonda.nome);

        if (!sondas.length) {
            alert('Abra a página principal do SAFS para carregar a lista de sondas.');
            return;
        }

        const modal = document.createElement('div');
        modal.id = 'safs-modal';
        modal.innerHTML = `
            <div style="position:fixed; inset:0; background:rgba(0,0,0,.45);
                        z-index:9999999; display:grid; place-items:center;">
                <div role="dialog" aria-modal="true" aria-labelledby="safs-titulo"
                     style="box-sizing:border-box; width:900px; max-width:95vw;
                            height:85vh; background:white; padding:20px;
                            border-radius:10px; display:flex; flex-direction:column;">
                    <h2 id="safs-titulo">SAFS Exportador</h2>
                    <div style="display:flex; gap:36px; margin-bottom:15px;">
                        <div>
                            <b>Situação</b><br>
                            ${Object.entries(situacoes).map(([id, situacao]) => `
                                <label>
                                    <input type="radio" name="safs-status" value="${id}"
                                           ${id === 'aberto' ? 'checked' : ''}>
                                    ${situacao.nome}
                                </label><br>
                            `).join('')}
                        </div>
                        <div>
                            <b>Tipo de Registro</b><br>
                            ${Object.entries(tipos).map(([id, tipo]) => `
                                <label>
                                    <input type="checkbox" class="safs-tipo" value="${id}" checked>
                                    ${tipo.nome}
                                </label><br>
                            `).join('')}
                        </div>
                    </div>
                    <input id="safs-pesquisa" type="search" aria-label="Pesquisar sonda"
                           placeholder="Pesquisar sonda..." style="padding:8px; margin-bottom:10px;">
                    <label style="margin-bottom:10px;">
                        <input type="checkbox" id="safs-todas"> Todas
                    </label>
                    <div id="safs-lista"
                         style="overflow:auto; flex:1; border:1px solid #ddd; padding:10px;"></div>
                    <div role="status" id="safs-mensagem"
                         style="margin-top:10px; overflow-wrap:anywhere;"></div>
                    <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:10px;">
                        <button id="safs-fechar" type="button">Fechar</button>
                        <button id="safs-exportar" type="button">Exportar</button>
                    </div>
                </div>
            </div>
        `;

        const lista = modal.querySelector('#safs-lista');
        const pesquisa = modal.querySelector('#safs-pesquisa');
        const todas = modal.querySelector('#safs-todas');
        const fechar = modal.querySelector('#safs-fechar');
        const exportar = modal.querySelector('#safs-exportar');
        const mensagem = modal.querySelector('#safs-mensagem');

        const itens = sondas.map(sonda => {
            const item = document.createElement('label');
            const caixa = document.createElement('input');
            caixa.type = 'checkbox';
            caixa.value = sonda.id;
            item.style.cssText = 'display:block; margin-bottom:4px;';
            item.append(caixa, ' ' + sonda.nome);
            lista.appendChild(item);
            return { item, caixa, nome: normalizar(sonda.nome) };
        });

        pesquisa.addEventListener('input', () => {
            const busca = normalizar(pesquisa.value);
            itens.forEach(({ item, nome }) => {
                item.style.display = nome.includes(busca) ? 'block' : 'none';
            });
        });

        todas.addEventListener('change', () => {
            itens.forEach(({ caixa }) => {
                caixa.checked = todas.checked;
            });
        });

        lista.addEventListener('change', () => {
            const marcadas = itens.filter(({ caixa }) => caixa.checked).length;
            todas.checked = marcadas === itens.length;
            todas.indeterminate = marcadas > 0 && marcadas < itens.length;
        });

        fechar.addEventListener('click', () => {
            modal.remove();
            botao.focus();
        });

        exportar.addEventListener('click', async () => {
            const ids = [...new Set(itens.filter(({ caixa }) => caixa.checked)
                .map(({ caixa }) => caixa.value))];
            const escolhidos = Array.from(modal.querySelectorAll('.safs-tipo:checked'),
                caixa => caixa.value);
            const situacao = situacoes[modal.querySelector('input[name="safs-status"]:checked').value];

            if (!ids.length || !escolhidos.length) {
                mensagem.textContent = !ids.length
                    ? 'Selecione pelo menos uma sonda.'
                    : 'Selecione pelo menos um tipo de registro.';
                return;
            }

            exportar.disabled = true;
            fechar.disabled = true;
            mensagem.textContent = 'Consultando o SAFS…';

            const inicioExportacao = new Date();
            const dataFinal = new Intl.DateTimeFormat('pt-BR', {
                timeZone: 'America/Sao_Paulo'
            }).format(inicioExportacao);
            const controle = new AbortController();
            const prazo = setTimeout(() => controle.abort(), 90000);

            try {
                const resultados = await Promise.all(escolhidos.map(async id => {
                    const tipo = tipos[id];

                    try {
                        const tabela = await consultarTabela(
                            tipo, ids, situacao.valores, dataFinal, controle.signal
                        );
                        return { id, tipo, ...tabela };
                    } catch (erro) {
                        const motivo = erro.name === 'AbortError'
                            ? 'A consulta excedeu o tempo de espera.'
                            : erro.message;
                        throw new Error(tipo.nome + ' — ' + motivo);
                    }
                }));

                clearTimeout(prazo);
                mensagem.textContent = 'Preparando o arquivo Excel…';
                const xlsx = await carregarSheetJS();
                gerarExcel(xlsx, resultados, ids.length, situacao.nome, inicioExportacao, dataFinal);
                mensagem.textContent = 'Download solicitado ao navegador.';
            } catch (erro) {
                mensagem.textContent = 'Não foi possível exportar. ' + erro.message;
            } finally {
                clearTimeout(prazo);
                controle.abort();
                exportar.disabled = false;
                fechar.disabled = false;
            }
        });

        document.body.appendChild(modal);
        pesquisa.focus();
    }

    async function consultarTabela(tipo, ids, status, dataFinal, signal) {
        const dados = new FormData();
        dados.append('dataInicial', dataInicial);
        dados.append('dataFinal', dataFinal);
        ids.forEach(id => dados.append('sonda[]', id));
        status.forEach(valor => dados.append('status[]', valor));

        const resposta = await fetch(pastaConsultas + tipo.caminho, {
            method: 'POST',
            body: dados,
            credentials: 'same-origin',
            signal
        });

        if (!resposta.ok) {
            throw new Error('O SAFS retornou HTTP ' + resposta.status + '.');
        }

        const html = await resposta.text();
        const pagina = new DOMParser().parseFromString(html, 'text/html');
        const tabela = pagina.querySelector('table');
        const colunas = Array.from(tabela?.rows[0]?.cells ?? [], celula =>
            extrairTexto(celula).replace(/\s+/g, ' ')
        );
        const chaves = colunas.map(normalizar);

        if (!['sonda', 'status', 'titulo', 'descricao', tipo.colunaId]
            .every(chave => chaves.includes(chave))) {
            throw new Error('A tabela esperada não apareceu. Verifique se a sessão do SAFS está ativa.');
        }

        const indices = colunas.map((nome, indice) => ({ nome, indice }))
            .filter(({ indice }) => chaves[indice] !== 'acoes');
        const linhas = [];

        for (const linha of Array.from(tabela.rows).slice(1)) {
            if (!linha.cells.length) {
                continue;
            }

            const primeira = linha.cells[0];
            const texto = normalizar(primeira.textContent);
            if (linha.cells.length === 1 && (
                primeira.matches('.dataTables_empty, .dt-empty') ||
                primeira.colSpan > 1 && /nenhum|sem registros|no data|no matching/.test(texto)
            )) {
                continue;
            }

            if (linha.cells.length !== colunas.length) {
                throw new Error('A tabela do SAFS tem uma linha com formato inesperado.');
            }
            linhas.push(indices.map(({ indice }) => extrairTexto(linha.cells[indice])));
        }

        return { cabecalhos: indices.map(({ nome }) => nome), linhas };
    }

    function extrairTexto(celula) {
        const conteudo = (celula.querySelector('.text-completa') ?? celula).cloneNode(true);
        conteudo.querySelectorAll('script, style, a, button').forEach(elemento => {
            if (elemento.matches('script, style') || /^ler (mais|menos)$/.test(normalizar(elemento.textContent))) {
                elemento.remove();
            }
        });
        conteudo.querySelectorAll('br').forEach(elemento => elemento.replaceWith('\n'));
        return conteudo.textContent
            .replace(/[\t\u00a0 ]+/g, ' ')
            .replace(/ *\r?\n */g, '\n')
            .replace(/(?:^|\s)Ler (?:mais|menos)\s*$/i, '')
            .trim();
    }

    function normalizar(texto) {
        return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase().replace(/\s+/g, ' ').trim();
    }

    function carregarSheetJS() {
        if (window.XLSX?.version === '0.20.3') {
            return Promise.resolve(window.XLSX);
        }

        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
            script.integrity = 'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';
            script.crossOrigin = 'anonymous';
            script.referrerPolicy = 'no-referrer';

            const falha = () => {
                clearTimeout(prazo);
                script.remove();
                reject(new Error('O navegador não conseguiu carregar a biblioteca do Excel (SheetJS).'));
            };

            const prazo = setTimeout(falha, 20000);
            script.addEventListener('error', falha, { once: true });
            script.addEventListener('load', () => {
                if (window.XLSX?.version !== '0.20.3') {
                    falha();
                    return;
                }
                clearTimeout(prazo);
                resolve(window.XLSX);
            }, { once: true });
            document.head.appendChild(script);
        });
    }

    function gerarExcel(xlsx, resultados, quantidadeSondas, situacao, momento, dataFinal) {
        const livro = xlsx.utils.book_new();
        const totais = new Map(resultados.map(({ id, linhas }) => [id, linhas.length]));
        const dataHora = new Intl.DateTimeFormat('pt-BR', {
            dateStyle: 'short',
            timeStyle: 'medium',
            timeZone: 'America/Sao_Paulo'
        }).format(momento);

        const resumo = xlsx.utils.aoa_to_sheet([
            ['Informação', 'Valor'],
            ['Data da exportação', dataHora],
            ['Situação', situacao],
            ['Quantidade de sondas', quantidadeSondas],
            ...Object.entries(tipos).map(([id, tipo]) => [
                'Total de ' + tipo.nome, totais.get(id) ?? 'Não consultado'
            ])
        ]);
        resumo['!cols'] = [{ wch: 29 }, { wch: 29 }];
        xlsx.utils.book_append_sheet(livro, resumo, 'Resumo');

        for (const { tipo, cabecalhos, linhas } of resultados) {
            if (!linhas.length) {
                continue;
            }

            const aba = xlsx.utils.aoa_to_sheet([cabecalhos, ...linhas]);
            aba['!cols'] = cabecalhos.map(nome => ({
                wch: /titulo|descricao|comentario/.test(normalizar(nome)) ? 55 : Math.max(15, nome.length + 2)
            }));
            xlsx.utils.book_append_sheet(livro, aba, tipo.nome);
        }

        const dataArquivo = dataFinal.split('/').reverse().join('-');
        xlsx.writeFile(livro, 'SAFS-Exportacao-' + dataArquivo + '.xlsx', { compression: true });
    }
})();
```
