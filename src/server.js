require("dotenv").config();
const app = require("./app");
const logger = require("./logger");
const PORT = process.env.PORT || 3000;
const { connectKafka } = require("./kafka/kafka");

// (async ()=>{
//   await connectKafka();
// })();

app.listen(PORT, () => {
  logger.info({ msg: `SIS Service running on ${PORT}` });
});
