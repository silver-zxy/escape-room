{
  description = "Informatik-Escape-Room: React-Frontend und REST-API";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs = { self, nixpkgs }:
    let
      inherit (nixpkgs) lib;
      fuerAlleSysteme = f: lib.genAttrs [ "x86_64-linux" "aarch64-linux" "aarch64-darwin" ]
        (system: f nixpkgs.legacyPackages.${system});
      nodeVon = pkgs: pkgs.nodejs_22;

      quellen = ordner: dateien: lib.fileset.toSource {
        root = ordner;
        fileset = lib.fileset.unions dateien;
      };
    in
    {
      packages = fuerAlleSysteme (pkgs:
        let
          nodejs = nodeVon pkgs;
          npmPaket = args: pkgs.buildNpmPackage ({
            inherit nodejs;
            version = "1.0.0";
            npmDeps = pkgs.importNpmLock { npmRoot = args.src; };
            npmConfigHook = pkgs.importNpmLock.npmConfigHook;
            # better-sqlite3 bringt fertige Binaries mit und soll nicht neu kompiliert werden
            npmRebuildFlags = [ "--ignore-scripts" ];
          } // args);

          frontend = npmPaket {
            pname = "escape-room-frontend";
            src = quellen ./frontend [
              ./frontend/src
              ./frontend/index.html
              ./frontend/vite.config.js
              ./frontend/package.json
              ./frontend/package-lock.json
            ];
            installPhase = "cp -r dist $out";
          };
        in
        {
          inherit frontend;

          default = npmPaket {
            pname = "escape-room";
            src = quellen ./backend [
              ./backend/src
              ./backend/tests
              ./backend/.npmrc
              ./backend/package.json
              ./backend/package-lock.json
            ];
            nativeBuildInputs = [ pkgs.makeWrapper ];
            dontNpmBuild = true;
            doCheck = true;
            checkPhase = "npm test";
            installPhase = ''
              ziel=$out/share/escape-room
              mkdir -p $ziel/backend $ziel/frontend
              cp -r src node_modules package.json $ziel/backend
              cp -r ${frontend} $ziel/frontend/dist
              makeWrapper ${lib.getExe nodejs} $out/bin/escape-room \
                --add-flags $ziel/backend/src/server.js \
                --run 'export DB_PATH="''${DB_PATH:-''${XDG_DATA_HOME:-$HOME/.local/share}/escape-room/escape-room.db}"'
            '';
            meta.mainProgram = "escape-room";
          };
        });

      apps = fuerAlleSysteme (pkgs:
        let
          skript = name: beschreibung: text: {
            type = "app";
            program = lib.getExe (pkgs.writeShellScriptBin name ''
              set -e
              export PATH=${lib.makeBinPath [ (nodeVon pkgs) ]}:$PATH
              while [ ! -f flake.nix ]; do
                [ "$PWD" != / ] || { echo "Bitte im Projektordner starten." >&2; exit 1; }
                cd ..
              done
              ${text}
            '');
            meta.description = beschreibung;
          };
        in
        {
          default = skript "escape-room-dev" "Backend und Frontend im Entwicklungsmodus" ''
            npm install --prefix backend --no-audit --no-fund
            npm install --prefix frontend --no-audit --no-fund
            npm run dev --prefix backend &
            trap "kill $!" EXIT
            npm run dev --prefix frontend -- --open
          '';

          test = skript "escape-room-test" "Backend-Tests" ''
            npm install --prefix backend --no-audit --no-fund
            npm test --prefix backend
          '';

          lint = skript "escape-room-lint" "ESLint für Backend und Frontend" ''
            npm install --no-audit --no-fund
            npm run lint
          '';

          server = {
            type = "app";
            program = lib.getExe self.packages.${pkgs.stdenv.hostPlatform.system}.default;
            meta.description = "Fertig gebaute Anwendung auf Port 3000";
          };
        });

      devShells = fuerAlleSysteme (pkgs: {
        default = pkgs.mkShell { packages = [ (nodeVon pkgs) pkgs.sqlite ]; };
      });

      checks = fuerAlleSysteme (pkgs: {
        default = self.packages.${pkgs.stdenv.hostPlatform.system}.default;
      });
    };
}
