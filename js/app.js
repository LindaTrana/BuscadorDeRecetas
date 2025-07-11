document.addEventListener('DOMContentLoaded', iniciarApp);


function iniciarApp(){

    let selectCategorias = document.querySelector('#categorias');

    obtenerCategorias();

    function obtenerCategorias(){

        let url = 'https://www.themealdb.com/api/json/v1/1/categories.php';
    
        fetch(url)
                .then(respuesta => respuesta.json())
                .then(datos =>{
                    console.log(datos.categories)
                    mostrarCategorias(datos.categories)
                })
    }

    function mostrarCategorias(categorias = []){
        categorias.forEach(categoria =>{
            const option = document.createElement('OPTION');
            option.value = categoria.strCategory;
            option.textContent = categoria.strCategory;

            selectCategorias.appendChild(option);
        })

    }

}