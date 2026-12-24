// Misma forma que cryptoAPI, pero responde con la muestra guardada por server/scripts/grabar-demo.js
export const loadDemo = async () => {
    const res = await fetch('/sample/analysis.json');
    if (!res.ok) throw new Error('No se pudo cargar la muestra');
    return res.json();
};

export const createDemoSource = ({ coins }) => ({
    analysis: async (coin) => ({ data: coins[coin].analysis }),
    chat: async ({ coins: [coin] }) => {
        const { dates, datasets } = coins[coin].chart;
        return { data: { chartData: { labels: dates, datasets } } };
    },
});
