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
width:700px;
max-width:95vw;
background:white;
padding:20px;
border-radius:10px;
">

<h2>
SAFS Exportador
</h2>

<p>
Infraestrutura carregada com sucesso.
</p>

<p>
Próxima etapa:
integrar seleção de sondas e exportação.
</p>

<div
style="
display:flex;
justify-content:flex-end;
gap:10px;
">

<button
id="safs-fechar">
Fechar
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

    }

})();
