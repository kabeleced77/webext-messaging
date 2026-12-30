// Prints the version to publish: package.json's if it is higher than the
// published one (manual minor/major release), otherwise published patch + 1.
const published = process.argv[2].split('.').map(Number)
const local = require('../package.json').version.split('.').map(Number)
const i = [0, 1, 2].find(n => local[n] !== published[n])
const [major, minor, patch] = published
console.log(
  i !== undefined && local[i] > published[i]
    ? local.join('.')
    : `${major}.${minor}.${patch + 1}`,
)
