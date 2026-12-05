export default {
  input: "gateway/contracts/openapi.v1.json",
  output: {
    path: "gateway/contracts/generated",
    entryFile: false,
  },
  plugins: ["@hey-api/typescript"],
};
