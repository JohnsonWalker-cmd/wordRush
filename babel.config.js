module.exports = {
  presets: [
    [
      "babel-preset-expo",
      { unstable_transformImportMeta: true, jsxImportSource: "nativewind" },
    ],
    "nativewind/babel",
  ],
};
