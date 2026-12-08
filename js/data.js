window.GAME_DATA = {
  "version": 1,
  "stage": {
    "src": "assets/stages/room_960x540.png",
    "w": 960,
    "h": 540,
    "ground": 470
  },
  "ui": {
    "impact": "assets/ui/fx_impact.png",
    "stars": "assets/ui/fx_stars.png",
    "smoke": "assets/ui/fx_smoke.png",
    "moon": "assets/ui/fx_moon.png",
    "slash": "assets/ui/fx_slash_blue.png",
    "slash_blue": "assets/ui/fx_slash_blue.png",
    "hearts": "assets/ui/fx_hearts.png",
    "win": "assets/ui/label_win.png",
    "player1": "assets/ui/label_player1.png",
    "girlPortrait": "assets/ui/girl_face_1.png",
    "boyPortrait": "assets/ui/boy_face_1.png",
    "girlRender": "assets/ui/girl_render.png",
    "boyPortraitBig": "assets/ui/boy_portrait.png"
  },
  "audio": {
    "base": "audio/",
    "sfx": [
      "punch_swing",
      "kick_swing",
      "hit_light",
      "hit_heavy",
      "block",
      "jump",
      "land",
      "special",
      "projectile",
      "ko",
      "win",
      "round_start",
      "ui_click"
    ],
    "music": "music_loop"
  },
  "rounds": {
    "time": 99,
    "maxWins": 2,
    "maxRounds": 3
  },
  "characters": {
    "mama": {
      "id": "mama",
      "name": "МАМА",
      "tagline": "FORCE WITH YOU",
      "accent": "#ff7ac8",
      "sprite": "girl",
      "spriteFacing": 1,
      "portrait": "assets/ui/girl_face_1.png",
      "render": "assets/ui/girl_render.png",
      "health": 100,
      "walk": 150,
      "jump": -720,
      "gravity": 2250,
      "hurt": {
        "w": 78,
        "h": 190,
        "crouch": 120
      },
      "frames": {
        "idle": [
          "assets/frames/girl/idle_1.png",
          "assets/frames/girl/idle_2.png",
          "assets/frames/girl/idle_3.png",
          "assets/frames/girl/idle_4.png"
        ],
        "run": [
          "assets/frames/girl/run_1.png",
          "assets/frames/girl/run_2.png",
          "assets/frames/girl/run_3.png",
          "assets/frames/girl/run_4.png"
        ],
        "punch": [
          "assets/frames/girl/punch_1.png",
          "assets/frames/girl/punch_2.png",
          "assets/frames/girl/punch_3.png",
          "assets/frames/girl/punch_4.png"
        ],
        "kick": [
          "assets/frames/girl/kick_1.png",
          "assets/frames/girl/kick_2.png",
          "assets/frames/girl/kick_3.png",
          "assets/frames/girl/kick_4.png"
        ],
        "block": [
          "assets/frames/girl/block_1.png",
          "assets/frames/girl/block_2.png",
          "assets/frames/girl/block_3.png"
        ],
        "jump": [
          "assets/frames/girl/jump_1.png",
          "assets/frames/girl/jump_2.png",
          "assets/frames/girl/jump_3.png",
          "assets/frames/girl/jump_4.png"
        ],
        "crouch": [
          "assets/frames/girl/crouch_1.png"
        ],
        "damage": [
          "assets/frames/girl/damage_1.png",
          "assets/frames/girl/damage_2.png",
          "assets/frames/girl/damage_3.png"
        ],
        "fall": [
          "assets/frames/girl/fall_1.png",
          "assets/frames/girl/fall_2.png",
          "assets/frames/girl/fall_3.png"
        ]
      },
      "attacks": {
        "punch": {
          "anim": "punch",
          "startup": 2,
          "active": 2,
          "recovery": 2,
          "damage": 8,
          "hit": {
            "x": 58,
            "y": -178,
            "w": 82,
            "h": 48
          },
          "meter": 8,
          "swing": "punch_swing",
          "hitSfx": "hit_light",
          "stun": 14,
          "push": 150
        },
        "kick": {
          "anim": "kick",
          "startup": 3,
          "active": 2,
          "recovery": 3,
          "damage": 13,
          "hit": {
            "x": 52,
            "y": -140,
            "w": 104,
            "h": 52
          },
          "meter": 10,
          "swing": "kick_swing",
          "hitSfx": "hit_heavy",
          "stun": 20,
          "push": 210
        },
        "air": {
          "anim": "kick",
          "startup": 2,
          "active": 3,
          "recovery": 0,
          "damage": 10,
          "hit": {
            "x": 40,
            "y": -130,
            "w": 92,
            "h": 56
          },
          "meter": 8,
          "swing": "kick_swing",
          "hitSfx": "hit_light",
          "stun": 16,
          "push": 170
        }
      },
      "special": {
        "name": "ЛУННЫЙ СЕРП",
        "cost": 50,
        "damage": 17,
        "speed": 540,
        "anim": "punch",
        "startup": 8,
        "active": 1,
        "recovery": 14,
        "spawn": 6,
        "projectile": "fx_moon",
        "sfx": "special",
        "projSfx": "projectile",
        "hitSfx": "hit_heavy",
        "stun": 26,
        "push": 260,
        "hit": {
          "x": 54,
          "y": -170,
          "w": 64,
          "h": 64
        }
      }
    },
    "yarik": {
      "id": "yarik",
      "name": "ЯРИК",
      "tagline": "THE BOY",
      "accent": "#ffc428",
      "sprite": "boy",
      "spriteFacing": -1,
      "portrait": "assets/ui/boy_face_1.png",
      "render": "assets/ui/boy_portrait.png",
      "health": 100,
      "walk": 150,
      "jump": -720,
      "gravity": 2250,
      "hurt": {
        "w": 78,
        "h": 190,
        "crouch": 120
      },
      "frames": {
        "idle": [
          "assets/frames/boy/idle_1.png",
          "assets/frames/boy/idle_2.png",
          "assets/frames/boy/idle_3.png",
          "assets/frames/boy/idle_4.png"
        ],
        "run": [
          "assets/frames/boy/run_1.png",
          "assets/frames/boy/run_2.png",
          "assets/frames/boy/run_3.png",
          "assets/frames/boy/run_4.png",
          "assets/frames/boy/run_5.png"
        ],
        "punch": [
          "assets/frames/boy/punch_1.png",
          "assets/frames/boy/punch_2.png",
          "assets/frames/boy/punch_3.png"
        ],
        "kick": [
          "assets/frames/boy/kick_1.png",
          "assets/frames/boy/kick_2.png"
        ],
        "block": [
          "assets/frames/boy/block_1.png",
          "assets/frames/boy/block_2.png",
          "assets/frames/boy/block_3.png"
        ],
        "jump": [
          "assets/frames/boy/jump_1.png",
          "assets/frames/boy/jump_2.png",
          "assets/frames/boy/jump_3.png",
          "assets/frames/boy/jump_4.png",
          "assets/frames/boy/jump_5.png"
        ],
        "jump_attack": [
          "assets/frames/boy/jump_attack_1.png",
          "assets/frames/boy/jump_attack_2.png"
        ],
        "crouch": [
          "assets/frames/boy/crouch_1.png",
          "assets/frames/boy/crouch_2.png"
        ],
        "damage": [
          "assets/frames/boy/damage_1.png",
          "assets/frames/boy/damage_2.png",
          "assets/frames/boy/damage_3.png"
        ],
        "fall": [
          "assets/frames/boy/fall_1.png",
          "assets/frames/boy/fall_2.png",
          "assets/frames/boy/fall_3.png"
        ]
      },
      "attacks": {
        "punch": {
          "anim": "punch",
          "startup": 3,
          "active": 2,
          "recovery": 2,
          "damage": 8,
          "hit": {
            "x": 58,
            "y": -178,
            "w": 82,
            "h": 48
          },
          "meter": 8,
          "swing": "punch_swing",
          "hitSfx": "hit_light",
          "stun": 14,
          "push": 150
        },
        "kick": {
          "anim": "kick",
          "startup": 4,
          "active": 2,
          "recovery": 3,
          "damage": 13,
          "hit": {
            "x": 52,
            "y": -140,
            "w": 104,
            "h": 52
          },
          "meter": 10,
          "swing": "kick_swing",
          "hitSfx": "hit_heavy",
          "stun": 20,
          "push": 210
        },
        "air": {
          "anim": "jump_attack",
          "startup": 2,
          "active": 3,
          "recovery": 0,
          "damage": 10,
          "hit": {
            "x": 40,
            "y": -130,
            "w": 92,
            "h": 56
          },
          "meter": 8,
          "swing": "kick_swing",
          "hitSfx": "hit_light",
          "stun": 16,
          "push": 170
        }
      },
      "special": {
        "name": "СИНИЙ РАЗРЕЗ",
        "cost": 50,
        "damage": 17,
        "speed": 560,
        "anim": "punch",
        "startup": 8,
        "active": 1,
        "recovery": 14,
        "spawn": 6,
        "projectile": "fx_slash_blue",
        "sfx": "special",
        "projSfx": "projectile",
        "hitSfx": "hit_heavy",
        "stun": 26,
        "push": 260,
        "hit": {
          "x": 54,
          "y": -170,
          "w": 64,
          "h": 64
        }
      }
    },
    "kirill": {
      "id": "kirill",
      "name": "КИРИЛЛ",
      "tagline": "THE BLADE",
      "accent": "#5ce1ff",
      "sprite": "kirill",
      "spriteFacing": 1,
      "portrait": "assets/ui/kirill_face_1.png",
      "render": "assets/ui/kirill_portrait.png",
      "health": 100,
      "walk": 150,
      "jump": -720,
      "gravity": 2250,
      "hurt": {
        "w": 78,
        "h": 190,
        "crouch": 120
      },
      "frames": {
        "idle": [
          "assets/frames/kirill/idle_1.png",
          "assets/frames/kirill/idle_2.png",
          "assets/frames/kirill/idle_3.png",
          "assets/frames/kirill/idle_4.png"
        ],
        "run": [
          "assets/frames/kirill/run_1.png",
          "assets/frames/kirill/run_2.png",
          "assets/frames/kirill/run_3.png",
          "assets/frames/kirill/run_4.png",
          "assets/frames/kirill/run_5.png"
        ],
        "punch": [
          "assets/frames/kirill/punch_1.png",
          "assets/frames/kirill/punch_2.png",
          "assets/frames/kirill/punch_3.png"
        ],
        "kick": [
          "assets/frames/kirill/kick_1.png",
          "assets/frames/kirill/kick_2.png"
        ],
        "block": [
          "assets/frames/kirill/block_1.png",
          "assets/frames/kirill/block_2.png",
          "assets/frames/kirill/block_3.png"
        ],
        "jump": [
          "assets/frames/kirill/jump_1.png",
          "assets/frames/kirill/jump_2.png",
          "assets/frames/kirill/jump_3.png",
          "assets/frames/kirill/jump_4.png",
          "assets/frames/kirill/jump_5.png"
        ],
        "jump_attack": [
          "assets/frames/kirill/jump_attack_1.png",
          "assets/frames/kirill/jump_attack_2.png"
        ],
        "crouch": [
          "assets/frames/kirill/crouch_1.png",
          "assets/frames/kirill/crouch_2.png"
        ],
        "damage": [
          "assets/frames/kirill/damage_1.png",
          "assets/frames/kirill/damage_2.png",
          "assets/frames/kirill/damage_3.png"
        ],
        "fall": [
          "assets/frames/kirill/fall_1.png",
          "assets/frames/kirill/fall_2.png",
          "assets/frames/kirill/fall_3.png"
        ]
      },
      "attacks": {
        "punch": {
          "anim": "punch",
          "startup": 3,
          "active": 2,
          "recovery": 2,
          "damage": 8,
          "hit": {
            "x": 58,
            "y": -178,
            "w": 82,
            "h": 48
          },
          "meter": 8,
          "swing": "punch_swing",
          "hitSfx": "hit_light",
          "stun": 14,
          "push": 150
        },
        "kick": {
          "anim": "kick",
          "startup": 4,
          "active": 2,
          "recovery": 3,
          "damage": 13,
          "hit": {
            "x": 52,
            "y": -140,
            "w": 104,
            "h": 52
          },
          "meter": 10,
          "swing": "kick_swing",
          "hitSfx": "hit_heavy",
          "stun": 20,
          "push": 210
        },
        "air": {
          "anim": "jump_attack",
          "startup": 2,
          "active": 3,
          "recovery": 0,
          "damage": 10,
          "hit": {
            "x": 40,
            "y": -130,
            "w": 92,
            "h": 56
          },
          "meter": 8,
          "swing": "kick_swing",
          "hitSfx": "hit_light",
          "stun": 16,
          "push": 170
        }
      },
      "special": {
        "name": "ЛЕДЯНОЙ РАЗРЕЗ",
        "cost": 50,
        "damage": 16,
        "speed": 580,
        "anim": "punch",
        "startup": 8,
        "active": 1,
        "recovery": 14,
        "spawn": 6,
        "projectile": "fx_slash_blue",
        "sfx": "special",
        "projSfx": "projectile",
        "hitSfx": "hit_heavy",
        "stun": 26,
        "push": 260,
        "hit": {
          "x": 54,
          "y": -170,
          "w": 64,
          "h": 64
        }
      }
    }
  }
};
