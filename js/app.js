document.addEventListener('DOMContentLoaded', iniciarApp);


function iniciarApp(){

    let selectCategorias = document.querySelector('#categorias');
    const resultado = document.querySelector('#resultado');

    if(selectCategorias){
        selectCategorias.addEventListener('change', seleccionarCategoria)
        obtenerCategorias();
    }

    const favoritosDiv = document.querySelector('.favoritos')

    if(favoritosDiv){
        obtenerFavoritos();
    }
    const modal = new bootstrap.Modal('#modal',{});


    function obtenerCategorias(){

        let url = 'https://www.themealdb.com/api/json/v1/1/categories.php';
    
        fetch(url)
                .then(respuesta => respuesta.json())
                .then(datos =>{
                    mostrarCategorias(datos.categories)
                })
    }

    function mostrarCategorias(categorias){
        categorias.forEach(categoria =>{
            const option = document.createElement('OPTION');
            option.value = categoria.strCategory;
            option.textContent = categoria.strCategory;

            selectCategorias.appendChild(option);
        })

    }

    function seleccionarCategoria(e){
        let valor = e.target.value;
        let url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${valor}`
        fetch(url)
                .then(result => result.json())
                .then(result => mostrarReceta(result.meals))
    }

    function mostrarReceta(recetas){
        
        limpiarHtml(resultado);

        const heading = document.createElement('H2');
        heading.classList.add('text-center','text-black','my-5');
        heading.textContent = recetas.length ? 'Resultado' : 'No hay resultados';
        resultado.appendChild(heading);
        
        recetas.forEach((receta)=>{
            const {idMeal,strMeal,strMealThumb} = receta;

            const recetaContenedor = document.createElement('DIV');
            recetaContenedor.classList.add('col-md-4');

            const recetaCard = document.createElement('DIV');
            recetaCard.classList.add('card','mb-4');

            const recetaImagen = document.createElement('IMG');
            recetaImagen.classList.add('card-img-top');
            recetaImagen.alt = `Imagen de la receta ${strMeal ?? receta.titulo}`;
            recetaImagen.src = strMealThumb ?? receta.img;

            const recetaCardBody = document.createElement('DIV');
            recetaCardBody.classList.add('card-body');

            const recetaHeading = document.createElement('H3');
            recetaHeading.classList.add('card-title','mb-3');
            recetaHeading.textContent = strMeal

            const recetaButton = document.createElement('BUTTON');
            recetaButton.classList.add('btn','btn-danger');
            recetaButton.textContent = 'Ver receta';
            recetaButton.onclick = function(){
                seleccionarReceta(idMeal ?? receta.id);
            }

            recetaCardBody.appendChild(recetaHeading);
            recetaCardBody.appendChild(recetaButton);

            recetaCard.appendChild(recetaImagen);
            recetaCard.appendChild(recetaCardBody);

            recetaContenedor.appendChild(recetaCard);

            resultado.appendChild(recetaContenedor);
        })
    }

    function seleccionarReceta(id){
        let url = `https://themealdb.com/api/json/v1/1/lookup.php?i=${id}`;

        fetch(url)
        .then(resultado => resultado.json())
        .then(resultado => mostrarDetalleReceta(resultado.meals[0]))
    }

    function mostrarDetalleReceta(receta){
        const {idMeal,strInstructions,strMeal,strMealThumb} = receta
        
        const modalTitle = document.querySelector('.modal .modal-title');
        const modalBody = document.querySelector('.modal .modal-body');

        modalTitle.textContent = strMeal;
        modalBody.innerHTML = `
            <img class="img-fluid" src="${strMealThumb}" alt=" receta ${strMeal}"'
            <h3 class="my-3">Instrucciones</h3>
            <p>${strInstructions}</p>
            <h3 class="my-3">Ingredientes y cantidades</h3>
        `;

        const listGroup = document.createElement('UL');
        listGroup.classList.add('list-group');

        for(let i = 1; i <=20; i++){
            if(receta[`strIngredient${i}`]){
                const ingrediente = receta[`strIngredient${i}`];
                const cantidad = receta[`strMeasure${i}`];

                const ingredienteLi = document.createElement('LI');
                ingredienteLi.classList.add('list-group-item');
                ingredienteLi.textContent = `${ingrediente} - ${cantidad}`

                listGroup.appendChild(ingredienteLi);
            }
        }

        modalBody.appendChild(listGroup);

        const modaFooter = document.querySelector('.modal-footer');
        limpiarHtml(modaFooter);

        const btnGuardar = document.createElement('BUTTON');
        btnGuardar.classList.add('btn','btn-danger','col');
        btnGuardar.textContent = comprobarExistencia(idMeal) ? 'Eliminar Favorito' : 'Guardar Favorito';
        btnGuardar.onclick = function(){

            if(comprobarExistencia(idMeal)){
                eliminarFavorito(idMeal);
                btnGuardar.textContent = 'Guardar Favorito';
                mostraAlerta('Eliminado Correctamente');
                location.reload()
                return;
            }
            agregarFavorito({
                id:idMeal,
                titulo:strMeal,
                img:strMealThumb
            });

            btnGuardar.textContent = 'Eliminar Favorito';
            mostraAlerta('Agregado Correctamente');
        }

        const btnCerrar = document.createElement('BUTTON');
        btnCerrar.classList.add('btn','btn-secondary','col');
        btnCerrar.textContent = 'Cerrar';
        btnCerrar.onclick = function(){
            modal.hide();
        }

        modaFooter.appendChild(btnGuardar);
        modaFooter.appendChild(btnCerrar);

        modal.show();
    }

    function agregarFavorito(receta){
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? []
        localStorage.setItem('favoritos', JSON.stringify([...favoritos,receta]))
    }

    function comprobarExistencia(id){
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        return favoritos.some(receta => receta.id === id);
    }

    function mostraAlerta(mensaje){
        const toastDiv = document.querySelector('#toast');
        const toastBody = document.querySelector('.toast-body');
        const toast = new bootstrap.Toast(toastDiv);
        toastBody.textContent = mensaje;
        toast.show();
    }

    function eliminarFavorito(id){
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        const listaFavoritos = favoritos.filter(fav => fav.id !== id);
        localStorage.setItem('favoritos', JSON.stringify(listaFavoritos));
    }

    // FAVORITOS
    function obtenerFavoritos(){
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        if(favoritos.length){
            mostrarReceta(favoritos);
            return;
        }

        const noFavoritos = document.createElement('P');
        noFavoritos.classList.add('fs-4','text-center','font-bold','mt-5');
        noFavoritos.textContent = 'No hay favoritos';
        favoritosDiv.appendChild(noFavoritos);

    }

    //-----------
    function limpiarHtml(opcion){
        while(opcion.firstChild){
            opcion.removeChild(opcion.firstChild);
        }
    }
}
