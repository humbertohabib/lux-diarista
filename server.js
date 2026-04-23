const app = require("./src/app");

const port = process.env.PORT || 10000;

app.listen(port, () => {
  console.log(`Lux Diarista rodando em http://localhost:${port}`);
});
