// Dados com as coordenadas reais de GPS agrupadas na área vazia demarcada
class VagaUrbana {
    constructor(id, setor, lat, lng, anguloRotacao) {
        this.id = id;
        this.setor = setor;
        this.lat = lat;
        this.lng = lng;
        this.anguloRotacao = anguloRotacao; 
        
        this.ocupada = false;
        this.motorista = null;
        this.placa = null;
        this.modelo = null;
    }
}

class AppVagas {
    constructor() {
        // Coordenadas movidas EXATAMENTE para o grande bolsão de estacionamento
        // na área indicada do mapa de Maringá (Área sem casas/construções)
        this.vagas = [
            // Fileira Superior (Setor A)
            new VagaUrbana('A-01', 'Bolsão Central', -23.426780, -51.938753, 0),
            new VagaUrbana('A-02', 'Bolsão Central', -23.42700, -51.938761, 0),
            new VagaUrbana('A-03', 'Bolsão Central', -23.427092, -51.938751, 0),
            new VagaUrbana('A-04', 'Bolsão Central', -23.427201, -51.938764, 0),
            
            // Fileira Inferior (Setor B)
            new VagaUrbana('B-01', 'Bolsão Central', -23.426852, -51.937935

, 0),
            new VagaUrbana('B-02', 'Bolsão Central', -23.427035, -51.937946

, 0),
            new VagaUrbana('B-03', 'Bolsão Central', -23.427180, -51.937973

, 0),
            new VagaUrbana('B-04', 'Bolsão Central',-23.42709522723536, -51.93793501913521


, 0),
        ];

        // Simulando algumas vagas já ocupadas
        this.vagas[1].ocupada = true;
        this.vagas[1].placa = "XYZ-9988";
        this.vagas[4].ocupada = true;
        this.vagas[4].placa = "MGA-0000";
        this.vagas[6].ocupada = true;
        this.vagas[6].placa = "ABC-1234";

        this.marcadores = {}; 
        this.initMap();
        this.renderListaLateral();
    }

    initMap() {
        // 1. Câmera centralizada perfeitamente no novo bolsão.
        this.map = L.map('mapa-real', {
            zoomControl: true
        }).setView([-23.42490, -51.93595], 19);

        // 2. Adiciona os Tiles REAIS
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            attribution: 'Map data &copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>',
            maxZoom: 20
        }).addTo(this.map);

        this.renderMarcadoresNoMapa();
    }

    renderMarcadoresNoMapa() {
        // Limpa os blocos antigos
        for (let id in this.marcadores) {
            this.map.removeLayer(this.marcadores[id]);
        }

        this.vagas.forEach(vaga => {
            const status = vaga.ocupada ? 'ocupada' : 'livre';
            const textoBloco = vaga.ocupada ? vaga.placa : 'LIVRE';
            
            const htmlBloco = `<div class="vaga-bloco-mapa ${status}" style="width: 75px; height: 26px; transform: rotate(${vaga.anguloRotacao}deg);">
                ${textoBloco}
            </div>`;

            const iconVaga = L.divIcon({
                className: '', 
                html: htmlBloco,
                iconSize: [75, 26],
                iconAnchor: [37, 13] 
            });

            const marker = L.marker([vaga.lat, vaga.lng], { icon: iconVaga }).addTo(this.map);
            
            marker.on('click', () => this.clicouNaVaga(vaga.id));

            this.marcadores[vaga.id] = marker;
        });
    }

    clicouNaVaga(idDaVaga) {
        const vaga = this.vagas.find(v => v.id === idDaVaga);

        if (vaga.ocupada) {
            if (confirm(`A vaga ${vaga.id} está ocupada. Deseja liberar e sair da vaga?`)) {
                vaga.ocupada = false;
                vaga.motorista = null;
                vaga.placa = null;
                vaga.modelo = null;
                this.atualizarTudo();
            }
        } else {
            const inputNome = document.getElementById('motorista').value.trim();
            const inputModelo = document.getElementById('modelo').value.trim();
            const inputPlaca = document.getElementById('placa').value.trim().toUpperCase();

            if (!inputNome || !inputModelo || !inputPlaca) {
                alert("ERRO: Para estacionar, você precisa preencher seu Nome, Modelo e Placa no menu lateral!");
                return;
            }

            if (confirm(`Confirmar o estacionamento do veículo ${inputPlaca} na vaga livre ${vaga.id}?`)) {
                vaga.ocupada = true;
                vaga.motorista = inputNome;
                vaga.modelo = inputModelo;
                vaga.placa = inputPlaca;
                this.atualizarTudo();
            }
        }
    }

    atualizarTudo() {
        this.renderMarcadoresNoMapa();
        this.renderListaLateral();
    }

    renderListaLateral() {
        const ul = document.getElementById('lista-lateral');
        ul.innerHTML = '';

        this.vagas.forEach(vaga => {
            const li = document.createElement('li');
            li.className = vaga.ocupada ? 'ocupada' : 'livre';
            
            const textoPlaca = vaga.ocupada ? vaga.placa : 'Disponível';
            const badgeTexto = vaga.ocupada ? 'Ocupado' : 'Livre';

            li.innerHTML = `
                <div>
                    <strong>${vaga.setor} (${vaga.id})</strong><br>
                    <span style="font-size: 0.75rem; color: #94a3b8; margin-top:4px; display:inline-block;">
                        ${vaga.ocupada ? 'Veículo: ' + textoPlaca : 'Pronto para uso'}
                    </span>
                </div>
                <div class="badge">${badgeTexto}</div>
            `;
            
            ul.appendChild(li);
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new AppVagas();
});
