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

            fontWeight:'bold',

            cursor:'pointer'

        }
    );

    btn.onclick =
async () => {

    const select =
        document.querySelector(
            '#sonda'
        );

    if (!select) {

        alert(
            'Campo de sonda não encontrado.'
        );

        return;
    }

    const primeiraSonda =
        Array
            .from(
                select.options
            )
            .find(
                o =>
                    o.value &&
                    o.text.trim()
            );

    if (!primeiraSonda) {

        alert(
            'Nenhuma sonda encontrada.'
        );

        return;
    }

    const fd =
        new FormData();

    fd.append(
        'dataInicial',
        '01/01/1900'
    );

    fd.append(
        'dataFinal',
        new Date()
            .toLocaleDateString(
                'pt-BR'
            )
    );

    fd.append(
        'sonda[]',
        primeiraSonda.value
    );

    fd.append(
        'status[]',
        '1'
    );

    try {

        const resposta =
            await fetch(

                '/app/safs/acompanhamentos/desvioGestao/desvioGestaoConsulta.php',

                {
                    method:'POST',
                    body:fd
                }

            );

        const html =
            await resposta.text();

        const doc =
            new DOMParser()
                .parseFromString(
                    html,
                    'text/html'
                );

        const tabela =
            doc.querySelector(
                'table'
            );

        if (!tabela) {

            alert(
                'Tabela não encontrada.'
            );

            return;

        }

        const quantidade =
            tabela.rows.length - 1;

        alert(

            'Consulta realizada com sucesso.\n\n' +

            'Sonda: ' +
            primeiraSonda.text.trim() +
            '\n\n' +

            'Registros encontrados: ' +
            quantidade

        );

    }
    catch(e){

        console.error(
            e
        );

        alert(
            'Erro ao consultar SAFS.'
        );

    }

};
    document.body
        .appendChild(
            btn
        );

})();
