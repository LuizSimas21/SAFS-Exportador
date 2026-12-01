(function(){

    if (
        document.getElementById(
            'safs-exportador-btn'
        )
    ) {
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

            cursor:'pointer',

            fontWeight:'bold'

        }
    );

    btn.onclick =
        () => {

            alert(
                'SAFS Exportador v1.0.0\n\n' +
                'Bookmarklet funcionando corretamente.\n\n' +
                'Próximo passo: integrar a versão completa do exportador ao arquivo safs-exportador.js.'
            );

        };

    document.body
        .appendChild(
            btn
        );

})();
