// Guarda una muestra real del análisis para la demo sin servidor: node scripts/grabar-demo.js
const fs = require('fs');
const path = require('path');
const { getPriceSeries } = require('../src/services/cryptoService');
const { analyzeTechnicals, DAYS_FOR_ANALYSIS } = require('../src/services/technicalService');
const provider = require('../src/providers').get('crypto');

const DESTINO = path.join(__dirname, '..', '..', 'client', 'public', 'sample', 'analysis.json');
const DIAS_GRAFICA = 30;
// Sin clave, CoinGecko corta a partir de unas pocas peticiones por minuto
const PAUSA_MS = 9000;
const INTENTOS = 4;

const esperar = (ms) => new Promise(r => setTimeout(r, ms));

const descargarSerie = async (id) => {
    for (let intento = 1; intento <= INTENTOS; intento++) {
        const serie = await getPriceSeries(id, DAYS_FOR_ANALYSIS);
        if (serie.length > 0) return serie;
        await esperar(PAUSA_MS * 2 * intento);
    }
    throw new Error(`Sin precios de ${id}: no se guarda una muestra incompleta`);
};

const grabar = async () => {
    const coins = {};
    for (const { symbol: id, name } of provider.listUniverse()) {
        const serie = await descargarSerie(id);
        // El análisis usa la misma serie que la gráfica, así una moneda cuesta una sola petición
        provider.getPriceSeries = async () => serie.map(p => p.price);
        const ultimos = serie.slice(-(DIAS_GRAFICA + 1));
        coins[id] = {
            analysis: await analyzeTechnicals(id),
            chart: {
                dates: ultimos.map(p => new Date(p.t).toISOString().slice(0, 10)),
                datasets: [{ label: name, data: ultimos.map(p => p.price) }],
            },
        };
        console.log(`✓ ${name}: ${coins[id].analysis.signal}`);
        await esperar(PAUSA_MS);
    }
    fs.mkdirSync(path.dirname(DESTINO), { recursive: true });
    fs.writeFileSync(DESTINO, JSON.stringify({ capturedAt: new Date().toISOString(), source: 'CoinGecko', coins }));
    console.log(`Guardado en ${DESTINO}`);
};

grabar().catch(e => { console.error(e.message); process.exit(1); });
