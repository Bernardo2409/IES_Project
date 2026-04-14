const express = require('express');
const cors = require('cors');
const app = express();
const { fetchOne } = require('./db/query');

app.use(cors());
app.use(express.json());

const rotasEdu = require('./routes/edu');
const rotasBerna = require('./routes/berna');
const rotasJonny = require('./routes/jonny');
const rotasTomasio = require('./routes/tomasio');

app.use('/api/edu', rotasEdu);
app.use('/api/berna', rotasBerna);
app.use('/api/jonny', rotasJonny);
app.use('/api/tomasio', rotasTomasio);

app.get('/api/db/ping', async (_req, res) => {
	try {
		const result = await fetchOne('SELECT 1 AS ok');
		res.json({ ok: true, result });
	} catch (error) {
		res.status(500).json({ ok: false, error: 'Database unavailable' });
	}
});

app.listen(5000, () => console.log("Servidor em execução na porta 5000"));