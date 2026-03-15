import express from 'express';
import authRouter from './routes/auth.routes.js';

const app = express();
const port = 5000;
app.use(express.json())

app.use('/api/v1/auth', authRouter)

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})