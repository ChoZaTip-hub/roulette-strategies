import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";

/** Явный список плагинов — иногда уменьшает шум PostCSS в цепочке Vite */
export default {
  plugins: [tailwindcss(), autoprefixer()],
};
