const fs = require('fs');
try {
  const doc = JSON.parse(fs.readFileSync('swagger.json', 'utf8'));
  const writeMethodsWithoutBody = [];
  const statusCounts = {};

  for (const [path, pathItem] of Object.entries(doc.paths || {})) {
    for (const [method, operation] of Object.entries(pathItem)) {
      if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;

      const status = operation['x-backend-status'] || 'unmarked';
      statusCounts[status] = (statusCounts[status] || 0) + 1;

      if (['post', 'put', 'patch'].includes(method) && !operation.requestBody) {
        writeMethodsWithoutBody.push(`${method.toUpperCase()} ${path}`);
      }
    }
  }

  console.log('Swagger JSON is valid');
  console.log('server', doc.servers?.[0]?.url);
  console.log('paths', Object.keys(doc.paths || {}).length);
  console.log('components', typeof doc.components !== 'undefined');
  console.log('backend status counts', statusCounts);
  console.log(
    'write APIs missing requestBody',
    writeMethodsWithoutBody.length ? writeMethodsWithoutBody : 'none',
  );
} catch (e) {
  console.error('ERROR', e.message);
  console.error(e.stack);
  process.exit(1);
}
