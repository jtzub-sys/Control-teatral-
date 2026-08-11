const ASPECTOS_INDIVIDUALES_DEFECTO = [
  { id: 'c1', titulo: 'Memorización del texto', desc: 'Me sé todas mis líneas con fluidez.' },
  { id: 'c2', titulo: 'Comprensión del personaje', desc: 'Entiendo los objetivos y emociones de mi personaje.' },
  { id: 'c3', titulo: 'Proyección de voz', desc: 'Hablo con volumen adecuado para que me escuchen en el fondo.' },
  { id: 'c4', titulo: 'Dicción y articulación', desc: 'Pronuncio cada palabra con claridad.' }
];

const ASPECTOS_GRUPO_DEFECTO = [
  { id: 'g_esceno', etiqueta: '🎨 Escenografía y Utilería' },
  { id: 'g_puesta', etiqueta: '🎭 Puesta en Escena y Bloqueo' },
  { id: 'g_tiempo', etiqueta: '⏱️ Gestión del Tiempo / Duración' }
];

const NIVELES_LOGRO = [
  { key: 'Insuficiente', label: 'Insuficiente' },
  { key: 'Emergente', label: 'Emergente' },
  { key: 'En Desarrollo', label: 'En Desarrollo' },
  { key: 'Lograr', label: 'Lograr' }
];

let db = JSON.parse(localStorage.getItem('teatroDB_v19')) || {
  claseActiva: "Teatro 1A",
  clases: {
    "Teatro 1A": {
      aspectosIndividuales: JSON.parse(JSON.stringify(ASPECTOS_INDIVIDUALES_DEFECTO)),
      aspectosGrupoConfig: JSON.parse(JSON.stringify(ASPECTOS_GRUPO_DEFECTO)),
      estudiantes: [
        { id: 1, nombre: "Mateo Gómez", personaje: "Puck", grupo: "Sin Grupo", checks: {}, habitos: { preparado: 'Insuficiente', participacion: 'Insuficiente', resiliente: 'Insuficiente' } },
        { id: 2, nombre: "Camila Rivas", personaje: "Hermia", grupo: "Grupo 1 - Bosque", checks: {}, habitos: { preparado: 'Lograr', participacion: 'En Desarrollo', resiliente: 'Emergente' } }
      ],
      gruposData: {
        "Grupo 1 - Bosque": {
          checksGrupo: {},
          numEnsayos: 3,
          detallesEnsayos: {},
          generalCompletado: false,
          generalNivel: 'Insuficiente'
        }
      }
    }
  }
};

function getClaseActual() {
  if (!db.clases[db.claseActiva]) {
    db.claseActiva = Object.keys(db.clases)[0] || "Clase Principal";
  }
  const c = db.clases[db.claseActiva];
  if (!c.aspectosIndividuales) c.aspectosIndividuales = JSON.parse(JSON.stringify(ASPECTOS_INDIVIDUALES_DEFECTO));
  if (!c.aspectosGrupoConfig) c.aspectosGrupoConfig = JSON.parse(JSON.stringify(ASPECTOS_GRUPO_DEFECTO));
  return c;
}

function saveData() {
  localStorage.setItem('teatroDB_v19', JSON.stringify(db));
  renderSelectorClases();
  renderComboEliminar();
  render();
}

function guardarTodoManual() {
  localStorage.setItem('teatroDB_v19', JSON.stringify(db));
  alert('💾 ¡Todos los cambios han sido guardados exitosamente!');
}

function actualizarDatosEstudiante(id, campo, nuevoValor) {
  const c = getClaseActual();
  const est = c.estudiantes.find(e => e.id === id);
  if (est) {
    est[campo] = nuevoValor;
    localStorage.setItem('teatroDB_v19', JSON.stringify(db));
    renderComboEliminar();
  }
}

function crearNuevaClase() {
  const nombre = prompt("Nombre de la nueva clase:");
  if (nombre && nombre.trim() !== "") {
    const nomTrim = nombre.trim();
    if (!db.clases[nomTrim]) {
      db.clases[nomTrim] = { 
        aspectosIndividuales: JSON.parse(JSON.stringify(ASPECTOS_INDIVIDUALES_DEFECTO)),
        aspectosGrupoConfig: JSON.parse(JSON.stringify(ASPECTOS_GRUPO_DEFECTO)),
        estudiantes: [], 
        gruposData: {} 
      };
      db.claseActiva = nomTrim;
      saveData();
      renderEditorChecklist();
      renderEditorAspectosGrupo();
      if (document.getElementById('eval-tab').classList.contains('active')) renderEvaluacionOrdenada();
    } else alert("Ya existe una clase con ese nombre.");
  }
}

function cambiarClaseActiva(nombreClase) {
  if (db.clases[nombreClase]) {
    db.claseActiva = nombreClase;
    saveData();
    renderEditorChecklist();
    renderEditorAspectosGrupo();
    if (document.getElementById('eval-tab').classList.contains('active')) renderEvaluacionOrdenada();
  }
}

function renderSelectorClases() {
  const sel = document.getElementById('select-clase-activa');
  sel.innerHTML = Object.keys(db.clases).map(c => `
    <option value="${c}" ${c === db.claseActiva ? 'selected' : ''}>${c}</option>
  `).join('');
  document.getElementById('titulo-banco-clase').innerText = `Banco de Datos: ${db.claseActiva}`;
}

function renderComboEliminar() {
  const sel = document.getElementById('select-eliminar-estudiante');
  const c = getClaseActual();
  if (!c.estudiantes || c.estudiantes.length === 0) {
    sel.innerHTML = '<option value="">Sin estudiantes registrados</option>';
    return;
  }
  sel.innerHTML = c.estudiantes.map(e => `
    <option value="${e.id}">${e.nombre} (${e.personaje}) - [${e.grupo}]</option>
  `).join('');
}

function switchTab(tabId, btn) {
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
  btn.classList.add('active');
  
  if (tabId === 'eval-tab') renderEvaluacionOrdenada();
  if (tabId === 'checklist-tab') renderEditorChecklist();
  if (tabId === 'aspectos-grupo-tab') renderEditorAspectosGrupo();
}

function renderTarjetaEstudianteHtml(e) {
  return `
    <div class="draggable-card" id="card-est-${e.id}">
      <span class="drag-handle-student" draggable="true" ondragstart="dragStart(event, ${e.id})" title="Arrastrar para mover de grupo">☰</span>
      <div class="student-inputs-flex">
        <input type="text" class="input-edit-inline nombre" value="${e.nombre.replace(/"/g, '&quot;')}" placeholder="Nombre" onchange="actualizarDatosEstudiante(${e.id}, 'nombre', this.value)">
        <input type="text" class="input-edit-inline personaje" value="${e.personaje.replace(/"/g, '&quot;')}" placeholder="Personaje" onchange="actualizarDatosEstudiante(${e.id}, 'personaje', this.value)">
      </div>
      <button class="btn-del" onclick="eliminarEstudiante(${e.id})">🗑️</button>
    </div>
  `;
}

let draggedItemIdx = null;

function renderEditorChecklist() {
  const cont = document.getElementById('contenedor-editor-checklist');
  const c = getClaseActual();

  if (!c.aspectosIndividuales || c.aspectosIndividuales.length === 0) {
    cont.innerHTML = '<p style="color:#64748b; font-style:italic;">No hay criterios individuales.</p>';
    return;
  }

  cont.innerHTML = c.aspectosIndividuales.map((item, idx) => `
    <div class="editor-item" draggable="true" 
         ondragstart="handleSortStart(event, ${idx}, 'ind')" 
         ondragover="handleSortOver(event)" 
         ondragenter="handleSortEnter(event)"
         ondragleave="handleSortLeave(event)"
         ondrop="handleSortDrop(event, ${idx}, 'ind')" 
         ondragend="handleSortEnd(event)">
      <span class="drag-handle" title="Arrastrar para reordenar">☰</span>
      <div>
        <label style="font-size:0.75rem; font-weight:bold; color:#64748b;">Título</label>
        <input type="text" value="${item.titulo.replace(/"/g, '&quot;')}" onchange="actualizarCriterio(${idx}, 'titulo', this.value)">
      </div>
      <div>
        <label style="font-size:0.75rem; font-weight:bold; color:#64748b;">Descripción</label>
        <input type="text" value="${item.desc.replace(/"/g, '&quot;')}" onchange="actualizarCriterio(${idx}, 'desc', this.value)">
      </div>
      <div style="text-align:right;">
        <button class="btn btn-danger" onclick="eliminarCriterio(${idx})">🗑️</button>
      </div>
    </div>
  `).join('');
}

function renderEditorAspectosGrupo() {
  const cont = document.getElementById('contenedor-editor-aspectos-grupo');
  const c = getClaseActual();

  if (!c.aspectosGrupoConfig || c.aspectosGrupoConfig.length === 0) {
    cont.innerHTML = '<p style="color:#64748b; font-style:italic;">No hay aspectos de grupo configurados.</p>';
    return;
  }

  cont.innerHTML = c.aspectosGrupoConfig.map((item, idx) => `
    <div class="editor-item" draggable="true" style="grid-template-columns: auto 1fr auto;"
         ondragstart="handleSortStart(event, ${idx}, 'grp')" 
         ondragover="handleSortOver(event)" 
         ondragenter="handleSortEnter(event)"
         ondragleave="handleSortLeave(event)"
         ondrop="handleSortDrop(event, ${idx}, 'grp')" 
         ondragend="handleSortEnd(event)">
      <span class="drag-handle" title="Arrastrar para reordenar">☰</span>
      <div>
        <label style="font-size:0.75rem; font-weight:bold; color:#64748b;">Título / Etiqueta del Aspecto Grupal</label>
        <input type="text" value="${item.etiqueta.replace(/"/g, '&quot;')}" onchange="actualizarAspectoGrupo(${idx}, this.value)">
      </div>
      <div style="text-align:right;">
        <button class="btn btn-danger" onclick="eliminarAspectoGrupo(${idx})">🗑️</button>
      </div>
    </div>
  `).join('');
}

function handleSortStart(ev, idx, tipo) {
  draggedItemIdx = idx;
  ev.dataTransfer.setData('text/plain', JSON.stringify({ idx, tipo }));
  ev.currentTarget.classList.add('dragging');
}

function handleSortOver(ev) {
  ev.preventDefault();
  ev.dataTransfer.dropEffect = 'move';
}

function handleSortEnter(ev) {
  ev.preventDefault();
  const item = ev.currentTarget.closest('.editor-item');
  if (item) item.classList.add('drag-over-item');
}

function handleSortLeave(ev) {
  const item = ev.currentTarget.closest('.editor-item');
  if (item) item.classList.remove('drag-over-item');
}

function handleSortEnd(ev) {
  document.querySelectorAll('.editor-item').forEach(el => {
    el.classList.remove('dragging');
    el.classList.remove('drag-over-item');
  });
}

function handleSortDrop(ev, targetIdx, tipo) {
  ev.preventDefault();
  handleSortEnd(ev);

  if (draggedItemIdx === null || draggedItemIdx === targetIdx) return;

  const c = getClaseActual();
  const lista = tipo === 'ind' ? c.aspectosIndividuales : c.aspectosGrupoConfig;

  const [movedItem] = lista.splice(draggedItemIdx, 1);
  lista.splice(targetIdx, 0, movedItem);

  draggedItemIdx = null;
  saveData();

  if (tipo === 'ind') renderEditorChecklist();
  else renderEditorAspectosGrupo();
}

function actualizarCriterio(idx, campo, val) {
  const c = getClaseActual();
  if (c.aspectosIndividuales[idx]) {
    c.aspectosIndividuales[idx][campo] = val;
    saveData();
  }
}

function agregarNuevoCriterio() {
  const c = getClaseActual();
  c.aspectosIndividuales.push({ id: 'c_' + Date.now(), titulo: 'Nuevo Criterio', desc: 'Descripción del criterio' });
  saveData();
  renderEditorChecklist();
}

function eliminarCriterio(idx) {
  const c = getClaseActual();
  c.aspectosIndividuales.splice(idx, 1);
  saveData();
  renderEditorChecklist();
}

function actualizarAspectoGrupo(idx, val) {
  const c = getClaseActual();
  if (c.aspectosGrupoConfig[idx]) {
    c.aspectosGrupoConfig[idx].etiqueta = val;
    saveData();
  }
}

function agregarNuevoAspectoGrupo() {
  const c = getClaseActual();
  c.aspectosGrupoConfig.push({ id: 'g_' + Date.now(), etiqueta: '📌 Nuevo Aspecto Grupal' });
  saveData();
  renderEditorAspectosGrupo();
}

function eliminarAspectoGrupo(idx) {
  const c = getClaseActual();
  c.aspectosGrupoConfig.splice(idx, 1);
  saveData();
  renderEditorAspectosGrupo();
}

function asegurarEstructuraGrupo(g) {
  const c = getClaseActual();
  if (!c.gruposData) c.gruposData = {};
  if (!c.gruposData[g]) {
    c.gruposData[g] = {
      checksGrupo: {},
      numEnsayos: 3,
      detallesEnsayos: {},
      generalCompletado: false,
      generalNivel: 'Insuficiente'
    };
  }
  if (!c.gruposData[g].checksGrupo) c.gruposData[g].checksGrupo = {};
  if (!c.gruposData[g].detallesEnsayos) c.gruposData[g].detallesEnsayos = {};
}

function crearGrupo() {
  const nom = document.getElementById('nuevo-grupo-nombre').value.trim();
  if (nom) {
    asegurarEstructuraGrupo(nom);
    document.getElementById('nuevo-grupo-nombre').value = '';
    saveData();
  }
}

function crearEstudianteManual() {
  const nom = document.getElementById('nuevo-est-nombre').value.trim();
  const per = document.getElementById('nuevo-est-personaje').value.trim();
  if (nom) {
    const c = getClaseActual();
    c.estudiantes.push({
      id: Date.now() + Math.random(),
      nombre: nom,
      personaje: per || "Sin personaje",
      grupo: "Sin Grupo",
      checks: {},
      habitos: { preparado: 'Insuficiente', participacion: 'Insuficiente', resiliente: 'Insuficiente' }
    });
    document.getElementById('nuevo-est-nombre').value = '';
    document.getElementById('nuevo-est-personaje').value = '';
    saveData();
  }
}

function procesarCargaMasiva() {
  const textarea = document.getElementById('texto-masivo-estudiantes');
  const texto = textarea.value.trim();

  if (!texto) {
    alert("Por favor pega o escribe al menos un nombre antes de procesar.");
    return;
  }

  const lineas = texto.split('\n');
  let agregados = 0;
  const c = getClaseActual();

  lineas.forEach((linea, index) => {
    const l = linea.trim();
    if (l) {
      let nombre = l;
      let personaje = "Sin personaje";

      if (l.includes('\t')) {
        const partes = l.split('\t');
        nombre = partes[0].trim();
        if (partes[1]) personaje = partes[1].trim();
      } else if (l.includes(',')) {
        const partes = l.split(',');
        nombre = partes[0].trim();
        if (partes[1]) personaje = partes[1].trim();
      }

      if (nombre) {
        c.estudiantes.push({
          id: Date.now() + Math.random() + index,
          nombre: nombre,
          personaje: personaje,
          grupo: "Sin Grupo",
          checks: {},
          habitos: { preparado: 'Insuficiente', participacion: 'Insuficiente', resiliente: 'Insuficiente' }
        });
        agregados++;
      }
    }
  });

  textarea.value = '';
  saveData();
  alert(`¡Se crearon ${agregados} estudiantes correctamente en la clase "${db.claseActiva}"!`);
}

function eliminarEstudianteSeleccionado() {
  const sel = document.getElementById('select-eliminar-estudiante');
  const id = parseFloat(sel.value);
  if (id) eliminarEstudiante(id);
}

function eliminarEstudiante(id) {
  const c = getClaseActual();
  c.estudiantes = c.estudiantes.filter(e => e.id !== id);
  saveData();
  if (document.getElementById('eval-tab').classList.contains('active')) renderEvaluacionOrdenada();
}

function dragStart(ev, id) {
  ev.dataTransfer.setData("text/plain", id.toString());
  ev.dataTransfer.effectAllowed = "move";
}

function allowDrop(ev) { ev.preventDefault(); ev.dataTransfer.dropEffect = "move"; }

function dragEnter(ev) {
  ev.preventDefault();
  const zone = ev.currentTarget.closest('.dropzone');
  if (zone) zone.classList.add('dragover');
}

function dragLeave(ev) {
  const zone = ev.currentTarget.closest('.dropzone');
  if (zone && !zone.contains(ev.relatedTarget)) zone.classList.remove('dragover');
}

function drop(ev) {
  ev.preventDefault();
  const zone = ev.currentTarget.closest('.dropzone');
  if (!zone) return;
  zone.classList.remove('dragover');

  const id = parseFloat(ev.dataTransfer.getData("text/plain"));
  const grupoTarget = zone.getAttribute('data-grupo');

  const c = getClaseActual();
  const est = c.estudiantes.find(e => e.id === id);
  if (est && est.grupo !== grupoTarget) {
    est.grupo = grupoTarget;
    saveData();
  }
}

function importCSV(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(evt) {
    const lines = evt.target.result.split('\n');
    let cont = 0;
    const c = getClaseActual();
    lines.forEach((line, i) => {
      if (i === 0 && line.toLowerCase().includes('nombre')) return;
      const cols = line.split(',');
      if (cols.length >= 1 && cols[0].trim() !== '') {
        c.estudiantes.push({
          id: Date.now() + Math.random() + i,
          nombre: cols[0].trim(),
          personaje: cols[1] ? cols[1].trim() : "Sin personaje",
          grupo: "Sin Grupo",
          checks: {},
          habitos: { preparado: 'Insuficiente', participacion: 'Insuficiente', resiliente: 'Insuficiente' }
        });
        cont++;
      }
    });
    saveData();
    alert(`¡Se importaron ${cont} estudiantes a la clase "${db.claseActiva}"!`);
  };
  reader.readAsText(file);
}

function render() {
  const c = getClaseActual();

  const pool = document.getElementById('pool-estudiantes');
  const sinGrupo = c.estudiantes.filter(e => e.grupo === 'Sin Grupo');
  pool.innerHTML = sinGrupo.map(e => renderTarjetaEstudianteHtml(e)).join('');

  const contenedor = document.getElementById('contenedor-grupos');
  const listaGrupos = Object.keys(c.gruposData || {});
  
  contenedor.innerHTML = listaGrupos.map(g => {
    const integrs = c.estudiantes.filter(e => e.grupo === g);
    return `
      <div style="margin-bottom:20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <h4>📌 ${g}</h4>
          <span class="badge-count">${integrs.length} Integrantes</span>
        </div>
        <div class="dropzone" data-grupo="${g}" ondragover="allowDrop(event)" ondragenter="dragEnter(event)" ondragleave="dragLeave(event)" ondrop="drop(event)">
          ${integrs.map(e => renderTarjetaEstudianteHtml(e)).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function getColorEstiloHabito(val) {
  switch(val) {
    case 'Insuficiente':
      return 'background-color: var(--color-insuficiente); color: var(--text-insuficiente); border-color: #fca5a5;';
    case 'Emergente':
      return 'background-color: var(--color-emergente); color: var(--text-emergente); border-color: #fdba74;';
    case 'En Desarrollo':
      return 'background-color: var(--color-desarrollo); color: var(--text-desarrollo); border-color: #fde047;';
    case 'Lograr':
      return 'background-color: var(--color-lograr); color: var(--text-lograr); border-color: #86efac;';
    default:
      return '';
  }
}

function renderEvaluacionOrdenada() {
  const panel = document.getElementById('panel-evaluacion-grupos');
  let html = '';
  const c = getClaseActual();
  const listaGrupos = Object.keys(c.gruposData || {});

  listaGrupos.forEach(g => {
    asegurarEstructuraGrupo(g);
    const gInfo = c.gruposData[g];
    const alumnosGrupo = c.estudiantes.filter(e => e.grupo === g);

    let ensayosHTML = '';
    for (let i = 1; i <= gInfo.numEnsayos; i++) {
      const ensayoData = gInfo.detallesEnsayos[i] || { realizo: false, nivel: 'Insuficiente' };
      ensayosHTML += `
        <div class="ensayo-item">
          <div class="ensayo-item-header">
            <span>Ensayo ${i}</span>
            <label style="cursor:pointer; display:flex; align-items:center; gap:4px;">
              <input type="checkbox" ${ensayoData.realizo ? 'checked' : ''} onchange="toggleEnsayoEstado('${g}', ${i})"> Realizado
            </label>
          </div>
          <select class="select-color-nivel" style="${getColorEstiloHabito(ensayoData.nivel)}" onchange="updateEnsayoNivel('${g}', ${i}, this)">
            ${NIVELES_LOGRO.map(nl => `<option value="${nl.key}" ${ensayoData.nivel === nl.key ? 'selected' : ''}>${nl.label}</option>`).join('')}
          </select>
        </div>
      `;
    }

    html += `
      <div class="group-eval-block">
        <div class="group-eval-header">
          <div class="group-title-row">
            <h3>📁 ${g}</h3>
            <span class="badge-count">Total: ${alumnosGrupo.length} Estudiantes</span>
          </div>

          <div class="group-control-panel">
            <div class="group-control-section">
              <h4>Aspectos del Grupo</h4>
              <div class="group-checks">
                ${c.aspectosGrupoConfig.map(ag => `
                  <label>
                    <input type="checkbox" ${gInfo.checksGrupo[ag.id] ? 'checked' : ''} onchange="toggleGrupoCheckDinamico('${g}', '${ag.id}')">
                    ${ag.etiqueta}
                  </label>
                `).join('')}
              </div>
            </div>

            <div class="group-control-section">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <h4 style="margin:0;">Control de Ensayos del Grupo</h4>
                <div style="display:flex; align-items:center; gap:6px;">
                  <label for="ensayos-${g}" style="font-size:0.85rem; font-weight:bold;">Cantidad (1-10):</label>
                  <select id="ensayos-${g}" style="width:auto; padding:2px 6px;" onchange="updateNumEnsayos('${g}', this.value)">
                    ${[1,2,3,4,5,6,7,8,9,10].map(n => `<option value="${n}" ${gInfo.numEnsayos == n ? 'selected' : ''}>${n}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div class="ensayos-grid">
                ${ensayosHTML}
                
                <div class="ensayo-item" style="border-color: var(--primary-light); background: #f0f9ff;">
                  <div class="ensayo-item-header" style="color: var(--primary);">
                    <span>🌟 Ensayo General</span>
                    <label style="cursor:pointer; display:flex; align-items:center; gap:4px;">
                      <input type="checkbox" ${gInfo.generalCompletado ? 'checked' : ''} onchange="toggleGrupoCheck('${g}', 'generalCompletado')"> Realizado
                    </label>
                  </div>
                  <select class="select-color-nivel" style="${getColorEstiloHabito(gInfo.generalNivel)}" onchange="updateEnsayoGeneralNivel('${g}', this)">
                    ${NIVELES_LOGRO.map(nl => `<option value="${nl.key}" ${gInfo.generalNivel === nl.key ? 'selected' : ''}>${nl.label}</option>`).join('')}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${alumnosGrupo.length === 0 ? '<p style="color:#94a3b8; font-style:italic;">No hay estudiantes asignados a este grupo aún.</p>' : `
          <div class="students-grid">
            ${alumnosGrupo.map(e => renderTarjetaAlumno(e, c.aspectosIndividuales)).join('')}
          </div>
        `}
      </div>
    `;
  });

  const sinGrupo = c.estudiantes.filter(e => e.grupo === 'Sin Grupo');
  if (sinGrupo.length > 0) {
    html += `
      <div class="group-eval-block" style="border-color:#f59e0b;">
        <div class="group-eval-header">
          <div class="group-title-row">
            <h3 style="color:#b45309;">⚠️ Estudiantes Pendientes de Asignar Grupo</h3>
            <span class="badge-count" style="background:#fef3c7; color:#b45309;">Total: ${sinGrupo.length}</span>
          </div>
        </div>
        <div class="students-grid">
          ${sinGrupo.map(e => renderTarjetaAlumno(e, c.aspectosIndividuales)).join('')}
        </div>
      </div>
    `;
  }

  panel.innerHTML = html;
}

function renderTarjetaAlumno(e, criterios) {
  if (!e.checks) e.checks = {};
  if (!e.habitos) e.habitos = { preparado: 'Insuficiente', participacion: 'Insuficiente', resiliente: 'Insuficiente' };
  
  return `
    <div class="eval-card">
      <div style="display:flex; justify-content:space-between; align-items:flex-start;">
        <div>
          <strong>👤 ${e.nombre}</strong>
          <div style="color:#64748b; font-size:0.82rem;">Personaje: ${e.personaje}</div>
        </div>
        <button class="btn-del" onclick="eliminarEstudiante(${e.id})">🗑️</button>
      </div>

      <div class="checklist-title">Aspectos Individuales</div>

      <ul class="checklist">
        ${criterios.map(item => `
          <li>
            <input type="checkbox" ${e.checks[item.id] ? 'checked' : ''} onchange="toggleCheck(${e.id}, '${item.id}')">
            <span><strong>${item.titulo}:</strong> ${item.desc}</span>
          </li>
        `).join('')}
      </ul>

      <div class="habitos-box">
        <div style="font-weight:bold; font-size:0.8rem; color:#15803d; margin-bottom:6px; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px;">
          🌱 Hábitos del Éxito
        </div>

        <div class="leyenda-habitos">
          <span class="leyenda-tag tag-insuficiente">Insuficiente</span>
          <span class="leyenda-tag tag-emergente">Emergente</span>
          <span class="leyenda-tag tag-desarrollo">En Desarrollo</span>
          <span class="leyenda-tag tag-lograr">Lograr</span>
        </div>
        
        <div class="habito-row">
          <span title="Llega preparado, organiza sus materiales y aprovecha el tiempo.">🎒 <strong>Preparado:</strong></span>
          <select class="select-color-nivel" style="width: 140px; ${getColorEstiloHabito(e.habitos.preparado)}" onchange="updateHabito(${e.id}, 'preparado', this)">
            ${NIVELES_LOGRO.map(nl => `<option value="${nl.key}" ${e.habitos.preparado === nl.key ? 'selected' : ''}>${nl.label}</option>`).join('')}
          </select>
        </div>

        <div class="habito-row">
          <span title="Contribuye positivamente con participación, colaboración e involucramiento.">🗣️ <strong>Participación:</strong></span>
          <select class="select-color-nivel" style="width: 140px; ${getColorEstiloHabito(e.habitos.participacion)}" onchange="updateHabito(${e.id}, 'participacion', this)">
            ${NIVELES_LOGRO.map(nl => `<option value="${nl.key}" ${e.habitos.participacion === nl.key ? 'selected' : ''}>${nl.label}</option>`).join('')}
          </select>
        </div>

        <div class="habito-row">
          <span title="Demuestra perseverancia, aprende de sus errores y acepta retroalimentación.">💪 <strong>Resiliente:</strong></span>
          <select class="select-color-nivel" style="width: 140px; ${getColorEstiloHabito(e.habitos.resiliente)}" onchange="updateHabito(${e.id}, 'resiliente', this)">
            ${NIVELES_LOGRO.map(nl => `<option value="${nl.key}" ${e.habitos.resiliente === nl.key ? 'selected' : ''}>${nl.label}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>
  `;
}

function toggleCheck(id, key) {
  const c = getClaseActual();
  const est = c.estudiantes.find(e => e.id === id);
  if (est) {
    if (!est.checks) est.checks = {};
    est.checks[key] = !est.checks[key];
    saveData();
  }
}

function updateHabito(id, habitoKey, selectElem) {
  const val = selectElem.value;
  const c = getClaseActual();
  const est = c.estudiantes.find(e => e.id === id);
  if (est) {
    if (!est.habitos) est.habitos = {};
    est.habitos[habitoKey] = val;
    selectElem.style = "width: 140px; " + getColorEstiloHabito(val);
    saveData();
  }
}

function toggleGrupoCheckDinamico(grupo, aspectoId) {
  asegurarEstructuraGrupo(grupo);
  const c = getClaseActual();
  c.gruposData[grupo].checksGrupo[aspectoId] = !c.gruposData[grupo].checksGrupo[aspectoId];
  saveData();
}

function toggleGrupoCheck(grupo, key) {
  asegurarEstructuraGrupo(grupo);
  const c = getClaseActual();
  c.gruposData[grupo][key] = !c.gruposData[grupo][key];
  saveData();
  renderEvaluacionOrdenada();
}

function updateNumEnsayos(grupo, val) {
  asegurarEstructuraGrupo(grupo);
  const c = getClaseActual();
  c.gruposData[grupo].numEnsayos = parseInt(val);
  saveData();
  renderEvaluacionOrdenada();
}

function toggleEnsayoEstado(grupo, num) {
  asegurarEstructuraGrupo(grupo);
  const c = getClaseActual();
  if (!c.gruposData[grupo].detallesEnsayos[num]) {
    c.gruposData[grupo].detallesEnsayos[num] = { realizo: false, nivel: 'Insuficiente' };
  }
  c.gruposData[grupo].detallesEnsayos[num].realizo = !c.gruposData[grupo].detallesEnsayos[num].realizo;
  saveData();
}

function updateEnsayoNivel(grupo, num, selectElem) {
  const val = selectElem.value;
  asegurarEstructuraGrupo(grupo);
  const c = getClaseActual();
  if (!c.gruposData[grupo].detallesEnsayos[num]) {
    c.gruposData[grupo].detallesEnsayos[num] = { realizo: false, nivel: 'Insuficiente' };
  }
  c.gruposData[grupo].detallesEnsayos[num].nivel = val;
  selectElem.style = getColorEstiloHabito(val);
  saveData();
}

function updateEnsayoGeneralNivel(grupo, selectElem) {
  const val = selectElem.value;
  asegurarEstructuraGrupo(grupo);
  const c = getClaseActual();
  c.gruposData[grupo].generalNivel = val;
  selectElem.style = getColorEstiloHabito(val);
  saveData();
}

renderSelectorClases();
renderComboEliminar();
renderEditorChecklist();
renderEditorAspectosGrupo();
render();
