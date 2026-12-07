'use strict';
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const outputs = path.join(root, 'artifacts');
require('node:fs').mkdirSync(outputs, {recursive: true});
module.exports = {root, outputs};
