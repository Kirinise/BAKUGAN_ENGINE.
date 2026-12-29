// Procedural, mechanical Gen-1 Tigrerra family models.
// The geometry is built from reusable low-poly shell-like primitives; no organic fur
// or realistic animal anatomy. Coordinates are local to a palm-sized Bakugan.
export const TIGRERRA_MODEL_DATA = Object.freeze({
  Tigrerra: [
    ["body",[0,.50,-.02],[.40,.28,.62],"armor"],
    ["belly",[0,.40,.30],[.27,.16,.34],"light"],
    ["chest",[0,.62,.40],[.31,.25,.25],"armor"],
    ["head",[0,.77,.62],[.31,.27,.31],"armor"],
    ["muzzle",[0,.66,.87],[.20,.12,.19],"light"],
    ["jaw",[0,.57,.80],[.19,.07,.17],"metal"],
    ["earL",[-.22,1.00,.55],[.10,.17,.10],"armor"],
    ["earR",[.22,1.00,.55],[.10,.17,.10],"armor"],
    ["eyeL",[-.19,.82,.83],[.055,.055,.035],"glow"],
    ["eyeR",[.19,.82,.83],[.055,.055,.035],"glow"],
    ["legFL",[-.25,.25,.42],[.13,.28,.14],"armor"],
    ["legFR",[.25,.25,.42],[.13,.28,.14],"armor"],
    ["legBL",[-.25,.25,-.40],[.14,.28,.15],"armor"],
    ["legBR",[.25,.25,-.40],[.14,.28,.15],"armor"],
    ["pawFL",[-.25,.10,.46],[.16,.10,.17],"light"],
    ["pawFR",[.25,.10,.46],[.16,.10,.17],"light"],
    ["pawBL",[-.25,.10,-.43],[.16,.10,.17],"light"],
    ["pawBR",[.25,.10,-.43],[.16,.10,.17],"light"],
    ["tail",[0,.57,-.66],[.09,.10,.34],"metal"],
    ["tailTip",[0,.61,-.94],[.13,.13,.14],"accent"],
    ["stripe1",[-.34,.66,.10],[.055,.16,.24],"dark"],
    ["stripe2",[.34,.66,.10],[.055,.16,.24],"dark"],
    ["stripe3",[0,.77,-.32],[.23,.045,.08],"dark"],
    ["sideL",[-.37,.56,-.12],[.10,.23,.38],"accent"],
    ["sideR",[.37,.56,-.12],[.10,.23,.38],"accent"]
  ],
  "Blade Tigrerra": [
    ["pelvis",[0,.42,-.02],[.31,.23,.25],"armor"],
    ["torso",[0,.78,.02],[.34,.40,.27],"armor"],
    ["chest",[0,.91,.25],[.29,.24,.12],"light"],
    ["head",[0,1.25,.25],[.27,.27,.25],"armor"],
    ["muzzle",[0,1.15,.46],[.17,.10,.14],"light"],
    ["jaw",[0,1.06,.40],[.17,.07,.12],"metal"],
    ["earL",[-.19,1.47,.20],[.085,.15,.09],"accent"],
    ["earR",[.19,1.47,.20],[.085,.15,.09],"accent"],
    ["eyeL",[-.16,1.29,.46],[.05,.05,.03],"glow"],
    ["eyeR",[.16,1.29,.46],[.05,.05,.03],"glow"],
    ["armL",[-.43,.83,.04],[.13,.32,.14],"armor"],
    ["armR",[.43,.83,.04],[.13,.32,.14],"armor"],
    ["bladeL",[-.57,.96,.20],[.10,.34,.055],"accent"],
    ["bladeR",[.57,.96,.20],[.10,.34,.055],"accent"],
    ["legL",[-.19,.28,-.02],[.15,.29,.16],"armor"],
    ["legR",[.19,.28,-.02],[.15,.29,.16],"armor"],
    ["footL",[-.19,.10,.10],[.18,.11,.22],"light"],
    ["footR",[.19,.10,.10],[.18,.11,.22],"light"],
    ["backBladeL",[-.29,.94,-.22],[.08,.38,.07],"metal"],
    ["backBladeR",[.29,.94,-.22],[.08,.38,.07],"metal"],
    ["tail",[0,.48,-.31],[.08,.09,.28],"metal"],
    ["tailTip",[0,.51,-.55],[.12,.12,.13],"accent"],
    ["stripeL",[-.36,.79,.02],[.05,.22,.13],"dark"],
    ["stripeR",[.36,.79,.02],[.05,.22,.13],"dark"]
  ]
});
export const TIGRERRA_MATERIALS = Object.freeze({
 armor:"primary", light:"secondary", metal:"metal", accent:"accent", dark:"dark", glow:"glow"
});
