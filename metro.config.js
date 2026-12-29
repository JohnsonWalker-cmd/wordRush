module.exports = require("nativewind/metro").withNativeWind(
  require("expo/metro-config").getDefaultConfig(__dirname),
  { input: "./global.css" },
);
const baseResolve = module.exports.resolver.resolveRequest;
module.exports.resolver.resolveRequest = (ctx, name, platform) => {
  if (name.startsWith("zustand"))
    return ctx.resolveRequest(
      { ...ctx, unstable_enablePackageExports: false },
      name,
      platform,
    );
  return baseResolve
    ? baseResolve(ctx, name, platform)
    : ctx.resolveRequest(ctx, name, platform);
};
