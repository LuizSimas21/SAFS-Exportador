(function(){

    if(
        document.getElementById(
            'safs-exportador-btn'
        )
    ){
        return;
    }

    const btn =
        document.createElement(
            'button'
        );

    btn.id =
        'safs-exportador-btn';

    btn.innerText =
        'Exportar Desvios, Falhas e Acompanhamentos';

    Object.assign(
        btn.style,
        {
            position:'fixed',
            bottom:'20px',
            right:'20px',
            zIndex:'999999',
            background:'#0d6efd',
            color:'white',
            border:'none',
            borderRadius:'8px',
            padding:'12px 16px',
            fontWeight:'bold',
            cursor:'pointer'
        }
    );

    btn.onclick =
        abrirModal;

    document.body.appendChild(
        btn
    );

    function abrirModal(){

        document
            .getElementById(
                'safs-modal'
            )
            ?.remove();

        const sondas =
            Array.from(
                document.querySelector(
                    '#sondaPesquisa'
                ).options
            )
            .map(
                o => ({
                    id:o.value,
                    nome:o.text.trim()
                })
            )
            .filter(
                s =>
                    s.id &&
                    s.nome
            );

        const modal =
            document.createElement(
                'div'
            );

        modal.id =
            'safs-modal';

        modal.innerHTML = `

<div
style="
position:fixed;
inset:0;
background:rgba(0,0,0,.45);
z-index:9999999;
">

<div
style="
position:absolute;
top:50%;
left:50%;
transform:translate(-50%,-50%);
width:900px;
max-width:95vw;
height:85vh;
background:white;
padding:20px;
border-radius:10px;
display:flex;
flex-direction:column;
">

<h2>
SAFS Exportador
</h2>

<div
style="
display:flex;
gap:60px;
margin-bottom:15px;
">

<div>

<b>Situação</b>

<br>

<label>

<input
type="radio"
name="safs-status"
value="aberto"
checked>

Aberto

</label>

<br>

<label>

<input
type="radio"
name="safs-status"
value="concluido">

Concluído

</label>

<br>

<label>

<input
type="radio"
name="safs-status"
value="todos">

Todos

</label>

</div>

<div>

<b>Tipo de Registro</b>

<br>

<label>

<input
type="checkbox"
class="safs-tipo"
value="desvios"
checked>

Desvios

</label>

<br>

<label>

<input
type="checkbox"
class="safs-tipo"
value="falhas"
checked>

Falhas

</label>

<br>

<label>

<input
type="checkbox"
class="safs-tipo"
value="acompanhamentos"
checked>

Acompanhamentos

</label>

</div>

</div>

<div
style="
margin-bottom:10px;
">

<input
id="safs-pesquisa"
placeholder="Pesquisar sonda..."
style="
width:100%;
padding:8px;
">

</div>

<div
style="
margin-bottom:10px;
">

<label>

<input
type="checkbox"
id="safs-todas">

Todas

</label>

</div>

<div
id="safs-lista"
style="
overflow:auto;
flex:1;
border:1px solid #ddd;
padding:10px;
">

${sondas.map(

s => `

<label
class="safs-item"
data-nome="${s.nome.toLowerCase()}"
style="
display:block;
margin-bottom:4px;
">

<input
type="checkbox"
class="safs-sonda"
value="${s.id}">

${s.nome}

</label>

`

).join('')}

</div>

<div
style="
display:flex;
justify-content:flex-end;
gap:10px;
margin-top:10px;
">

<button
id="safs-fechar">

Fechar

</button>

<button
id="safs-exportar">

Exportar

</button>

</div>

</div>

</div>

`;

        document.body
            .appendChild(
                modal
            );

        document
            .getElementById(
                'safs-fechar'
            )
            .onclick =
                () =>
                    modal.remove();

        document
            .getElementById(
                'safs-pesquisa'
            )
            .addEventListener(
                'input',
                e => {

                    const texto =
                        e.target.value
                            .toLowerCase();

                    document
                        .querySelectorAll(
                            '.safs-item'
                        )
                        .forEach(
                            item => {

                                item.style.display =
                                    item.dataset.nome
                                        .includes(
                                            texto
                                        )
                                    ? 'block'
                                    : 'none';

                            }
                        );

                }
            );

        document
            .getElementById(
                'safs-todas'
            )
            .addEventListener(
                'change',
                e => {

                    document
                        .querySelectorAll(
                            '.safs-sonda'
                        )
                        .forEach(
                            c => {

                                c.checked =
                                    e.target.checked;

                            }
                        );

                }
            );

        document
            .getElementById(
                'safs-exportar'
            )
            .onclick =
                () => {

                    const ids =
                        Array.from(
                            document
                                .querySelectorAll(
                                    '.safs-sonda:checked'
                                )
                        )
                        .map(
                            x =>
                                x.value
                        );

                    const tipos =
                        Array.from(
                            document
                                .querySelectorAll(
                                    '.safs-tipo:checked'
                                )
                        )
                        .map(
                            x =>
                                x.value
                        );

                    const status =
                        document
                            .querySelector(
                                'input[name="safs-status"]:checked'
                            )
                            .value;

                    alert(

                        'Sondas selecionadas: ' +
                        ids.length +

                        '\n\nStatus: ' +
                        status +

                        '\n\nTipos:\n' +
                        tipos.join('\n')

                    );

                };

    }

})();
