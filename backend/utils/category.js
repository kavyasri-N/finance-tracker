exports.normalizeCategory = (cat) => cat.trim().toLowerCase();

exports.displayCategory = (cat) => {
  const n = cat.trim().toLowerCase();
  return n.charAt(0).toUpperCase() + n.slice(1);
};