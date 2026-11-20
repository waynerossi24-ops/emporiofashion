const menu = document.getElementById('menuPrincipal');
menu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        const collapse = bootstrap.Collapse.getInstance(menu);
        if (collapse){
            collapse.hide();
        }
    })
})