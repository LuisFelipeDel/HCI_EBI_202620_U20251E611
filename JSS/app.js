document.addEventListener('DOMContentLoaded', () => {
    // Inicializar datos en localStorage si no existen
    if (!localStorage.getItem('totalCO2')) {
        localStorage.setItem('totalCO2', '120');
    }

    if (!localStorage.getItem('misRecomendaciones')) {
        const iniciales = [
            "Usar botella reutilizable todos los días",
            "Desconectar cargadores que no estén en uso"
        ];
        localStorage.setItem('misRecomendaciones', JSON.stringify(iniciales));
    }

    // --- LÓGICA PARA "TU PROGRESO" (index.html) ---
    const totalCo2Span = document.getElementById('total-co2');
    const graficoCircular = document.getElementById('grafico-circular');
    const porcentajeTexto = document.getElementById('porcentaje-texto');
    const btnReiniciar = document.getElementById('btn-reiniciar');

    function actualizarVistaProgreso() {
        if (!totalCo2Span || !graficoCircular) return;
        
        const total = parseFloat(localStorage.getItem('totalCO2'));
        const limite = 200;
        const porcentaje = Math.min((total / limite) * 100, 100);

        totalCo2Span.textContent = total.toFixed(1);
        porcentajeTexto.textContent = `${porcentaje.toFixed(0)}% del límite mensual (${limite} kg)`;

        // Si supera el límite, el gráfico se pinta en rojo (10%), si no, en verde claro (30%)
        const colorProgreso = total > limite ? '#E74C3C' : '#74C69D';
        graficoCircular.style.background = `conic-gradient(${colorProgreso} ${porcentaje}%, #E8F5E9 0%)`;
    }

    if (btnReiniciar) {
        btnReiniciar.addEventListener('click', () => {
            if (confirm('¿Deseas reiniciar tu huella de carbono mensual a 0 kg?')) {
                localStorage.setItem('totalCO2', '0');
                actualizarVistaProgreso();
            }
        });
    }

    actualizarVistaProgreso();

    // --- LÓGICA PARA "MIS RECOMENDACIONES" EN TU PROGRESO ---
    const formNuevaRec = document.getElementById('form-nueva-rec');
    const inputNuevaRec = document.getElementById('input-nueva-rec');
    const listaMisRec = document.getElementById('lista-mis-recomendaciones');

    function renderizarMisRecomendaciones() {
        if (!listaMisRec) return;

        const recomendaciones = JSON.parse(localStorage.getItem('misRecomendaciones')) || [];
        listaMisRec.innerHTML = '';

        recomendaciones.forEach((texto, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${texto}</span>
                <button type="button" class="btn-eliminar-rec" data-index="${index}" title="Eliminar">✕</button>
            `;
            listaMisRec.appendChild(li);
        });

        // Eventos para eliminar recomendación
        document.querySelectorAll('.btn-eliminar-rec').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = this.getAttribute('data-index');
                recomendaciones.splice(idx, 1);
                localStorage.setItem('misRecomendaciones', JSON.stringify(recomendaciones));
                renderizarMisRecomendaciones();
            });
        });
    }

    if (formNuevaRec) {
        formNuevaRec.addEventListener('submit', (e) => {
            e.preventDefault();
            const texto = inputNuevaRec.value.trim();
            if (!texto) return;

            const recomendaciones = JSON.parse(localStorage.getItem('misRecomendaciones')) || [];
            recomendaciones.push(texto);
            localStorage.setItem('misRecomendaciones', JSON.stringify(recomendaciones));

            inputNuevaRec.value = '';
            renderizarMisRecomendaciones();
        });
    }

    renderizarMisRecomendaciones();

    // --- LÓGICA PARA "CONDUCIR" (conducir.html) ---
    const formConducir = document.getElementById('form-conducir');
    const resultadoViaje = document.getElementById('resultado-viaje');

    if (formConducir) {
        formConducir.addEventListener('submit', (e) => {
            e.preventDefault();

            const factorEmision = parseFloat(document.getElementById('tipo-vehiculo').value);
            const distancia = parseFloat(document.getElementById('distancia').value);

            if (isNaN(distancia) || distancia <= 0) return;

            const co2Generado = factorEmision * distancia;
            
            const totalActual = parseFloat(localStorage.getItem('totalCO2'));
            const nuevoTotal = totalActual + co2Generado;
            localStorage.setItem('totalCO2', nuevoTotal.toFixed(2));

            resultadoViaje.style.display = 'block';
            resultadoViaje.innerHTML = `
                Has generado <span style="color: #E74C3C;">${co2Generado.toFixed(2)} kg de CO₂</span> en este viaje.<br>
                <small>Este valor se ha sumado automáticamente al gráfico de "Tu progreso".</small>
            `;

            formConducir.reset();
        });
    }

    // --- LÓGICA PARA "VER RECOMENDACIONES" (recomendaciones.html) ---
    const botonesAplicar = document.querySelectorAll('.btn-aplicar');

    botonesAplicar.forEach(boton => {
        boton.addEventListener('click', function() {
            const tarjeta = this.parentElement;
            tarjeta.classList.toggle('completada');

            if (tarjeta.classList.contains('completada')) {
                this.textContent = '¡Aplicado!';
                this.style.backgroundColor = '#A8E6CF';
                this.style.color = '#1B4332';
            } else {
                this.textContent = 'Aplicar Consejo';
                this.style.backgroundColor = '#E74C3C';
                this.style.color = '#FFFFFF';
            }
        });
    });
});
