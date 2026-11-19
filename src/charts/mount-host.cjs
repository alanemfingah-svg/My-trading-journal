const React = require("react");
const Module = require("module");

function View(props) {
  return React.createElement("div", domProps(props));
}

function Text(props) {
  return React.createElement("span", domProps(props));
}

function useWindowDimensions() {
  return { width: 390, height: 844, scale: 1, fontScale: 1 };
}

function useColorScheme() {
  return "light";
}

function domProps(props) {
  if (!props) return props;
  const next = {};
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("accessibility") || key.startsWith("onResponder") || key.startsWith("onStart") || key === "onPress" || key === "onClick") continue;
    next[key] = value;
  }
  return next;
}

function unstable_createElement(type, props) {
  return React.createElement(type, domProps(props));
}

const host = {
  View,
  Text,
  useWindowDimensions,
  useColorScheme,
  unstable_createElement,
  Platform: { OS: "web" },
  StyleSheet: { create: (styles) => styles },
  Image: { resolveAssetSource: (source) => source },
};

const load = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "react-native") return host;
  return load.call(this, request, parent, isMain);
};

module.exports = host;
