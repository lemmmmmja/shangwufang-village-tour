// Virtual design positions in local survey metres [east, north, elevation].
// Ground is the height reference below the optical centre; aim lies on a surveyed surface.
window.VILLAGE_LIGHTING_ZONES = [
  {
    id: "historic-house",
    name: "古宅街巷",
    center: [-4, -23.8, 94.65],
    camera: {"position": [0, -15, 95.782765337], "yaw": 2.705, "pitch": -0.037},
    recommended: ["wall", "bollard", "pendant", "street"],
    fixtures: [
      {"id": "historic-house:1", "name": "古宅入口壁灯", "kind": "wall", "ground": [-4.53, -24.52, 94.09], "height": 2.74, "mount": [-4.53, -24.52, 96.83], "aim": [-4.699, -23.655, 94.096], "peak": 80, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 349, "beam": 74}},
      {"id": "historic-house:2", "name": "台阶低位灯", "kind": "bollard", "ground": [-8.8, -22.34, 94.12], "height": 0.82, "mount": [-8.8, -22.34, 94.94], "aim": [-8.061, -22.317, 94.295], "peak": 15, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 88, "beam": 64}},
      {"id": "historic-house:3", "name": "巷口杆灯", "kind": "street", "ground": [0.25, -26.82, 94.04], "height": 3.82, "mount": [0.25, -26.82, 97.86], "aim": [1.027, -28.245, 94.023], "peak": 155, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 151, "beam": 72}}
    ]
  },
  {
    id: "courtyard",
    name: "古院巷口",
    center: [-17, -40.333, 95.147],
    camera: {"position": [-14.307, -33.25, 96.816], "yaw": 2.77398, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "courtyard:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-16.122, -36.341, 95.149], "height": 0.82, "mount": [-16.122, -36.341, 95.969], "aim": [-15.7, -37, 95.158], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 147, "beam": 76}},
      {"id": "courtyard:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [-17.075, -39.91, 95.156], "height": 3.45, "mount": [-17.075, -39.91, 98.606], "aim": [-17, -40, 95.155], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 140, "beam": 88}},
      {"id": "courtyard:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [-18.858, -43.451, 95.134], "height": 0.82, "mount": [-18.858, -43.451, 95.954], "aim": [-18.3, -44, 95.129], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 135, "beam": 76}}
    ]
  },
  {
    id: "plaza",
    name: "北广场",
    center: [14.333, -7.667, 94.238],
    camera: {"position": [10.015, -14.473, 95.762], "yaw": -0.58768, "pitch": -0.076},
    recommended: ["bollard", "street", "pendant"],
    fixtures: [
      {"id": "plaza:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [11.396, -11.425, 94.142], "height": 0.82, "mount": [11.396, -11.425, 94.962], "aim": [12, -11, 94.15], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 55, "beam": 76}},
      {"id": "plaza:2", "name": "中段挑臂路灯", "kind": "street", "ground": [15.212, -8.707, 94.195], "height": 3.8, "mount": [15.212, -8.707, 97.995], "aim": [15, -8, 94.211], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 343, "beam": 76}},
      {"id": "plaza:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [16.546, -4.497, 94.344], "height": 0.82, "mount": [16.546, -4.497, 95.164], "aim": [16, -4, 94.352], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 312, "beam": 76}}
    ]
  },
  {
    id: "north-road",
    name: "北侧街道",
    center: [-10.515, 170.181, 104.386],
    camera: {"position": [-26.53, 161.607, 107.199], "yaw": -1.04875, "pitch": -0.076},
    recommended: ["street", "field"],
    fixtures: [
      {"id": "north-road:1", "name": "前段挑臂路灯", "kind": "street", "ground": [-20.243, 163.032, 105.355], "height": 3.8, "mount": [-20.243, 163.032, 109.155], "aim": [-20.658, 165.019, 105.383], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 348, "beam": 76}},
      {"id": "north-road:2", "name": "中段挑臂路灯", "kind": "street", "ground": [-9.572, 168.964, 104.525], "height": 3.8, "mount": [-9.572, 168.964, 108.325], "aim": [-10.248, 170.879, 104.532], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 341, "beam": 76}},
      {"id": "north-road:3", "name": "后段挑臂路灯", "kind": "street", "ground": [-1.695, 176.38, 103.216], "height": 3.8, "mount": [-1.695, 176.38, 107.016], "aim": [-0.64, 174.646, 103.244], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 149, "beam": 76}}
    ]
  },
  {
    id: "northwest-pond",
    name: "西北塘边",
    center: [-66.032, 150.928, 105.285],
    camera: {"position": [-81.506, 150.659, 107.489], "yaw": -1.55563, "pitch": -0.076},
    recommended: ["bollard", "street"],
    fixtures: [
      {"id": "northwest-pond:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-76.398, 151.522, 105.164], "height": 0.82, "mount": [-76.398, 151.522, 105.984], "aim": [-75.507, 150.789, 105.043], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 129, "beam": 76}},
      {"id": "northwest-pond:2", "name": "中段矮柱灯", "kind": "bollard", "ground": [-66.649, 151.889, 105.47], "height": 0.82, "mount": [-66.649, 151.889, 106.29], "aim": [-66.299, 150.789, 105.462], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 162, "beam": 76}},
      {"id": "northwest-pond:3", "name": "后段挑臂路灯", "kind": "street", "ground": [-56.593, 150.094, 105.309], "height": 3.8, "mount": [-56.593, 150.094, 109.109], "aim": [-56.29, 151.207, 105.349], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 15, "beam": 76}}
    ]
  },
  {
    id: "north-junction",
    name: "北侧交会口",
    center: [82.635, 150.649, 102.236],
    camera: {"position": [73.027, 158.323, 103.967], "yaw": -2.47067, "pitch": -0.076},
    recommended: ["street", "field"],
    fixtures: [
      {"id": "north-junction:1", "name": "前段挑臂路灯", "kind": "street", "ground": [77.139, 150.115, 102.215], "height": 3.8, "mount": [77.139, 150.115, 106.015], "aim": [78.632, 150.789, 102.185], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 66, "beam": 76}},
      {"id": "north-junction:2", "name": "中段挑臂路灯", "kind": "street", "ground": [80.889, 146.507, 102.204], "height": 3.8, "mount": [80.889, 146.507, 106.004], "aim": [82.235, 147.44, 102.207], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 55, "beam": 76}},
      {"id": "north-junction:3", "name": "后段挑臂路灯", "kind": "street", "ground": [88.097, 152.468, 102.203], "height": 3.8, "mount": [88.097, 152.468, 106.003], "aim": [87.039, 153.719, 102.316], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 320, "beam": 76}}
    ]
  },
  {
    id: "northeast-road",
    name: "东北进村路",
    center: [107.991, 168.228, 102.432],
    camera: {"position": [91.843, 157.067, 104.008], "yaw": -0.96165, "pitch": -0.076},
    recommended: ["street", "field"],
    fixtures: [
      {"id": "northeast-road:1", "name": "前段挑臂路灯", "kind": "street", "ground": [100.62, 160.271, 102.179], "height": 3.8, "mount": [100.62, 160.271, 105.979], "aim": [99.45, 162.508, 102.353], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 332, "beam": 76}},
      {"id": "northeast-road:2", "name": "中段挑臂路灯", "kind": "street", "ground": [108.573, 165.685, 102.263], "height": 3.8, "mount": [108.573, 165.685, 106.063], "aim": [107.457, 167.949, 102.416], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 334, "beam": 76}},
      {"id": "northeast-road:3", "name": "后段挑臂路灯", "kind": "street", "ground": [115.406, 176.129, 102.594], "height": 3.8, "mount": [115.406, 176.129, 106.394], "aim": [117.066, 174.227, 102.527], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 139, "beam": 76}}
    ]
  },
  {
    id: "north-upper-village",
    name: "北侧居住巷",
    center: [-54.021, 130.559, 103.279],
    camera: {"position": [-57.298, 145.123, 106.474], "yaw": -3.07539, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "north-upper-village:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-55.866, 139.239, 104.161], "height": 0.82, "mount": [-55.866, 139.239, 104.981], "aim": [-56.69, 138.651, 104.096], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 234, "beam": 76}},
      {"id": "north-upper-village:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [-56.832, 129.496, 103.182], "height": 3.45, "mount": [-56.832, 129.496, 106.632], "aim": [-56.69, 129.443, 103.187], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 110, "beam": 88}},
      {"id": "north-upper-village:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [-49.526, 123.023, 102.551], "height": 0.82, "mount": [-49.526, 123.023, 103.371], "aim": [-48.683, 123.583, 102.553], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 56, "beam": 76}}
    ]
  },
  {
    id: "east-upper-lane",
    name: "东北支路",
    center: [129.344, 130.42, 100.499],
    camera: {"position": [119.869, 154.556, 103.314], "yaw": -2.75732, "pitch": -0.076},
    recommended: ["street", "bollard", "pendant"],
    fixtures: [
      {"id": "east-upper-lane:1", "name": "前段挑臂路灯", "kind": "street", "ground": [123.281, 142.03, 100.9], "height": 3.8, "mount": [123.281, 142.03, 104.7], "aim": [125.073, 142.418, 100.885], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 78, "beam": 76}},
      {"id": "east-upper-lane:2", "name": "中段矮柱灯", "kind": "bollard", "ground": [127.263, 130.846, 100.409], "height": 0.82, "mount": [127.263, 130.846, 101.229], "aim": [129.077, 131.117, 100.438], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 82, "beam": 76}},
      {"id": "east-upper-lane:3", "name": "后段挑臂路灯", "kind": "street", "ground": [132.069, 117.445, 100.156], "height": 3.8, "mount": [132.069, 117.445, 103.956], "aim": [133.881, 117.724, 100.175], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 81, "beam": 76}}
    ]
  },
  {
    id: "east-crossing",
    name: "东北横街",
    center: [139.486, 89.263, 99.834],
    camera: {"position": [155.818, 85.54, 101.028], "yaw": 1.33484, "pitch": -0.076},
    recommended: ["street", "field"],
    fixtures: [
      {"id": "east-crossing:1", "name": "前段挑臂路灯", "kind": "street", "ground": [126.541, 90.332, 99.835], "height": 3.8, "mount": [126.541, 90.332, 103.635], "aim": [127.075, 91.355, 99.847], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 28, "beam": 76}},
      {"id": "east-crossing:2", "name": "中段挑臂路灯", "kind": "street", "ground": [139.027, 89.041, 99.998], "height": 3.8, "mount": [139.027, 89.041, 103.798], "aim": [139.486, 90.1, 100.046], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 23, "beam": 76}},
      {"id": "east-crossing:3", "name": "后段挑臂路灯", "kind": "street", "ground": [151.243, 85.382, 99.636], "height": 3.8, "mount": [151.243, 85.382, 103.436], "aim": [151.897, 86.333, 99.61], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 35, "beam": 76}}
    ]
  },
  {
    id: "east-pond",
    name: "塘畔主路北段",
    center: [79.165, 77.683, 99.573],
    camera: {"position": [80.233, 91.355, 101.909], "yaw": 3.00651, "pitch": -0.076},
    recommended: ["street", "field"],
    fixtures: [
      {"id": "east-pond:1", "name": "前段挑臂路灯", "kind": "street", "ground": [76.876, 87.208, 100.063], "height": 3.8, "mount": [76.876, 87.208, 103.863], "aim": [79.032, 86.333, 100], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 112, "beam": 76}},
      {"id": "east-pond:2", "name": "中段挑臂路灯", "kind": "street", "ground": [76.732, 78.312, 99.652], "height": 3.8, "mount": [76.732, 78.312, 103.452], "aim": [79.032, 77.962, 99.571], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 99, "beam": 76}},
      {"id": "east-pond:3", "name": "后段挑臂路灯", "kind": "street", "ground": [77.119, 69.004, 99.2], "height": 3.8, "mount": [77.119, 69.004, 103.0], "aim": [79.432, 68.754, 99.148], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 96, "beam": 76}}
    ]
  },
  {
    id: "east-mid-road",
    name: "塘畔主路中段",
    center: [81.968, 37.642, 97.938],
    camera: {"position": [80.233, 61.639, 100.576], "yaw": -3.08102, "pitch": -0.076},
    recommended: ["street", "field"],
    fixtures: [
      {"id": "east-mid-road:1", "name": "前段挑臂路灯", "kind": "street", "ground": [78.422, 50.61, 98.583], "height": 3.8, "mount": [78.422, 50.61, 102.383], "aim": [80.633, 50.338, 98.547], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 97, "beam": 76}},
      {"id": "east-mid-road:2", "name": "中段挑臂路灯", "kind": "street", "ground": [83.989, 38.765, 98.11], "height": 3.8, "mount": [83.989, 38.765, 101.91], "aim": [81.834, 38.2, 98.107], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 255, "beam": 76}},
      {"id": "east-mid-road:3", "name": "后段挑臂路灯", "kind": "street", "ground": [81.21, 24.482, 97.155], "height": 3.8, "mount": [81.21, 24.482, 100.955], "aim": [83.436, 24.388, 97.16], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 92, "beam": 76}}
    ]
  },
  {
    id: "east-housing",
    name: "东侧居住街",
    center: [109.86, 54.523, 96.452],
    camera: {"position": [92.33, 63.195, 100.189], "yaw": -2.02326, "pitch": -0.076},
    recommended: ["street", "bollard", "pendant"],
    fixtures: [
      {"id": "east-housing:1", "name": "前段挑臂路灯", "kind": "street", "ground": [99.143, 60.857, 96.599], "height": 3.8, "mount": [99.143, 60.857, 100.399], "aim": [99.45, 59.546, 96.596], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 167, "beam": 76}},
      {"id": "east-housing:2", "name": "中段矮柱灯", "kind": "bollard", "ground": [109.429, 53.883, 96.307], "height": 0.82, "mount": [109.429, 53.883, 97.127], "aim": [110.26, 54.942, 96.305], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 38, "beam": 76}},
      {"id": "east-housing:3", "name": "后段挑臂路灯", "kind": "street", "ground": [118.893, 48.155, 96.435], "height": 3.8, "mount": [118.893, 48.155, 100.235], "aim": [119.869, 49.082, 96.456], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 46, "beam": 76}}
    ]
  },
  {
    id: "east-end",
    name: "东侧村缘",
    center: [178.188, 25.644, 94.231],
    camera: {"position": [167.248, 31.611, 96.722], "yaw": -2.00185, "pitch": -0.076},
    recommended: ["field", "street"],
    fixtures: [
      {"id": "east-end:1", "name": "前段挑臂路灯", "kind": "street", "ground": [169.902, 29.944, 94.867], "height": 3.8, "mount": [169.902, 29.944, 98.667], "aim": [171.115, 30.248, 94.785], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 76, "beam": 76}},
      {"id": "east-end:2", "name": "中段高杆灯", "kind": "field", "ground": [177.348, 24.441, 94.036], "height": 6.0, "mount": [177.348, 24.441, 100.036], "aim": [178.321, 25.225, 94.064], "peak": 330, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3400, "angle": 51, "beam": 84}},
      {"id": "east-end:3", "name": "后段高杆灯", "kind": "field", "ground": [184.24, 20.578, 93.814], "height": 6.35, "mount": [184.24, 20.578, 100.164], "aim": [185.127, 21.458, 93.843], "peak": 330, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3400, "angle": 45, "beam": 84}}
    ]
  },
  {
    id: "east-south-lane",
    name: "东南居住巷",
    center: [110.927, -57.786, 92.507],
    camera: {"position": [95.847, -45.927, 94.648], "yaw": -2.23809, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "east-south-lane:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [102.563, -53.106, 92.775], "height": 0.82, "mount": [102.563, -53.106, 93.595], "aim": [103.454, -52.624, 92.754], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 62, "beam": 76}},
      {"id": "east-south-lane:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [110.127, -58.558, 91.742], "height": 3.45, "mount": [110.127, -58.558, 95.192], "aim": [110.26, -58.484, 91.737], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 61, "beam": 88}},
      {"id": "east-south-lane:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [119.12, -61.24, 93.039], "height": 0.82, "mount": [119.12, -61.24, 93.859], "aim": [119.068, -62.251, 93.03], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 183, "beam": 76}}
    ]
  },
  {
    id: "southeast-fields",
    name: "东南田边巷",
    center: [165.376, -102.989, 89.214],
    camera: {"position": [145.672, -110.43, 90.586], "yaw": -1.21941, "pitch": -0.076},
    recommended: ["field", "street"],
    fixtures: [
      {"id": "southeast-fields:1", "name": "前段高杆灯", "kind": "field", "ground": [152.969, -108.411, 89.086], "height": 6.0, "mount": [152.969, -108.411, 95.086], "aim": [153.098, -107.454, 89.091], "peak": 330, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3400, "angle": 8, "beam": 84}},
      {"id": "southeast-fields:2", "name": "中段高杆灯", "kind": "field", "ground": [165.828, -104.649, 89.213], "height": 6.0, "mount": [165.828, -104.649, 95.213], "aim": [165.91, -103.687, 89.222], "peak": 330, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3400, "angle": 5, "beam": 84}},
      {"id": "southeast-fields:3", "name": "后段高杆灯", "kind": "field", "ground": [177.227, -98.787, 89.304], "height": 6.35, "mount": [177.227, -98.787, 95.654], "aim": [177.12, -97.827, 89.328], "peak": 330, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3400, "angle": 354, "beam": 84}}
    ]
  },
  {
    id: "south-gate",
    name: "南端主路",
    center: [95.58, -180.839, 91.19],
    camera: {"position": [96.247, -209.16, 93.895], "yaw": 0.01617, "pitch": -0.076},
    recommended: ["street", "field"],
    fixtures: [
      {"id": "south-gate:1", "name": "前段挑臂路灯", "kind": "street", "ground": [94.639, -194.806, 91.743], "height": 3.8, "mount": [94.639, -194.806, 95.543], "aim": [96.648, -194.511, 91.842], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 82, "beam": 76}},
      {"id": "south-gate:2", "name": "中段挑臂路灯", "kind": "street", "ground": [98.256, -179.323, 90.997], "height": 3.8, "mount": [98.256, -179.323, 94.797], "aim": [96.247, -179.025, 91.055], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 278, "beam": 76}},
      {"id": "south-gate:3", "name": "后段挑臂路灯", "kind": "street", "ground": [95.872, -168.855, 90.672], "height": 3.8, "mount": [95.872, -168.855, 94.472], "aim": [93.845, -168.98, 90.673], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 266, "beam": 76}}
    ]
  },
  {
    id: "south-edge",
    name: "南侧横巷",
    center: [133.08, -160.47, 89.282],
    camera: {"position": [149.478, -159.436, 90.654], "yaw": 1.6231, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "south-edge:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [120.343, -162.527, 89.579], "height": 0.82, "mount": [120.343, -162.527, 90.399], "aim": [120.669, -161.865, 89.558], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 26, "beam": 76}},
      {"id": "south-edge:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [133.044, -159.877, 89.282], "height": 3.45, "mount": [133.044, -159.877, 92.732], "aim": [133.08, -159.772, 89.282], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 19, "beam": 88}},
      {"id": "south-edge:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [145.142, -160.422, 89.014], "height": 0.82, "mount": [145.142, -160.422, 89.834], "aim": [145.492, -159.772, 89.007], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 28, "beam": 76}}
    ]
  },
  {
    id: "south-middle",
    name: "南侧院落支路",
    center: [70.624, -160.888, 90.471],
    camera: {"position": [51.807, -153.912, 92.727], "yaw": -1.91923, "pitch": -0.076},
    recommended: ["bollard", "street", "pendant"],
    fixtures: [
      {"id": "south-middle:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [61.349, -156.39, 90.611], "height": 0.82, "mount": [61.349, -156.39, 91.431], "aim": [61.416, -157.261, 90.587], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 176, "beam": 76}},
      {"id": "south-middle:2", "name": "中段挑臂路灯", "kind": "street", "ground": [69.998, -161.635, 90.416], "height": 3.8, "mount": [69.998, -161.635, 94.216], "aim": [70.624, -161.027, 90.426], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 46, "beam": 76}},
      {"id": "south-middle:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [79.23, -165.008, 90.416], "height": 0.82, "mount": [79.23, -165.008, 91.236], "aim": [79.833, -164.376, 90.401], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 44, "beam": 76}}
    ]
  },
  {
    id: "southwest-court",
    name: "西南院坪",
    center: [-44.946, -142.611, 101.564],
    camera: {"position": [-61.561, -134.922, 102.23], "yaw": -1.94929, "pitch": -0.076},
    recommended: ["bollard", "street", "pendant"],
    fixtures: [
      {"id": "southwest-court:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-54.638, -137.264, 101.058], "height": 0.82, "mount": [-54.638, -137.264, 101.878], "aim": [-53.487, -137.17, 101.065], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 85, "beam": 76}},
      {"id": "southwest-court:2", "name": "中段挑臂路灯", "kind": "street", "ground": [-45.555, -143.363, 101.461], "height": 3.8, "mount": [-45.555, -143.363, 105.261], "aim": [-44.679, -142.611, 101.464], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 49, "beam": 76}},
      {"id": "southwest-court:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [-37.58, -148.766, 102.085], "height": 0.82, "mount": [-37.58, -148.766, 102.905], "aim": [-36.672, -148.053, 102.164], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 52, "beam": 76}}
    ]
  },
  {
    id: "southwest-road",
    name: "西南进村路",
    center: [-115.543, -132.566, 100.046],
    camera: {"position": [-127.629, -148.607, 100.617], "yaw": -0.63868, "pitch": -0.076},
    recommended: ["street", "field"],
    fixtures: [
      {"id": "southwest-road:1", "name": "前段挑臂路灯", "kind": "street", "ground": [-123.251, -145.348, 99.545], "height": 3.8, "mount": [-123.251, -145.348, 103.345], "aim": [-123.95, -143.867, 99.61], "peak": 150, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3200, "angle": 335, "beam": 76}},
      {"id": "southwest-road:2", "name": "中段挑臂路灯", "kind": "street", "ground": [-117.462, -131.534, 100.561], "height": 3.8, "mount": [-117.462, -131.534, 104.361], "aim": [-115.943, -132.148, 100.58], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 112, "beam": 76}},
      {"id": "southwest-road:3", "name": "后段挑臂路灯", "kind": "street", "ground": [-106.005, -122.793, 99.904], "height": 3.8, "mount": [-106.005, -122.793, 103.704], "aim": [-106.735, -121.684, 99.948], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 327, "beam": 76}}
    ]
  },
  {
    id: "west-entry",
    name: "西侧沿塘路",
    center: [-161.317, -55.414, 101.143],
    camera: {"position": [-177.999, -75.226, 103.492], "yaw": -0.67376, "pitch": -0.076},
    recommended: ["bollard", "street"],
    fixtures: [
      {"id": "west-entry:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-169.102, -66.133, 101.529], "height": 0.82, "mount": [-169.102, -66.133, 102.349], "aim": [-170.392, -64.762, 101.683], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 317, "beam": 76}},
      {"id": "west-entry:2", "name": "中段矮柱灯", "kind": "bollard", "ground": [-159.756, -57.132, 101.313], "height": 0.82, "mount": [-159.756, -57.132, 102.133], "aim": [-160.783, -55.554, 101.32], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 327, "beam": 76}},
      {"id": "west-entry:3", "name": "后段挑臂路灯", "kind": "street", "ground": [-151.578, -47.38, 100.442], "height": 3.8, "mount": [-151.578, -47.38, 104.242], "aim": [-152.776, -45.927, 100.426], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 320, "beam": 76}}
    ]
  },
  {
    id: "western-housing",
    name: "西侧村巷",
    center: [-120.347, 3.879, 100.412],
    camera: {"position": [-129.535, 14.635, 102.739], "yaw": -2.4553, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "western-housing:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-126.83, 9.065, 100.967], "height": 0.82, "mount": [-126.83, 9.065, 101.787], "aim": [-125.952, 9.739, 100.979], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 52, "beam": 76}},
      {"id": "western-housing:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [-120.9, 3.814, 100.697], "height": 3.45, "mount": [-120.9, 3.814, 104.147], "aim": [-120.747, 3.879, 100.691], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 67, "beam": 88}},
      {"id": "western-housing:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [-115.309, -2.519, 99.62], "height": 0.82, "mount": [-115.309, -2.519, 100.44], "aim": [-114.342, -1.98, 99.565], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 61, "beam": 76}}
    ]
  },
  {
    id: "southwest-lane",
    name: "西南横巷",
    center: [-79.243, -112.337, 100.181],
    camera: {"position": [-97.45, -110.678, 101.055], "yaw": -1.68367, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "southwest-lane:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-90.021, -111.399, 99.828], "height": 0.82, "mount": [-90.021, -111.399, 100.648], "aim": [-89.519, -112.058, 99.827], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 143, "beam": 76}},
      {"id": "southwest-lane:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [-79.567, -111.529, 100.228], "height": 3.45, "mount": [-79.567, -111.529, 103.678], "aim": [-79.51, -111.639, 100.229], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 153, "beam": 88}},
      {"id": "southwest-lane:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [-69.161, -114.001, 100.487], "height": 0.82, "mount": [-69.161, -114.001, 101.307], "aim": [-68.701, -113.313, 100.488], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 34, "beam": 76}}
    ]
  },
  {
    id: "south-intersection",
    name: "南部巷道",
    center: [-2.642, -91.688, 92.755],
    camera: {"position": [-19.099, -92.323, 95.154], "yaw": -1.56443, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "south-intersection:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-11.434, -91.756, 92.968], "height": 0.82, "mount": [-11.434, -91.756, 93.788], "aim": [-11.049, -92.386, 92.947], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 149, "beam": 76}},
      {"id": "south-intersection:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [-1.898, -91.872, 92.691], "height": 3.45, "mount": [-1.898, -91.872, 96.141], "aim": [-1.841, -91.967, 92.689], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 149, "beam": 88}},
      {"id": "south-intersection:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [4.739, -91.415, 92.717], "height": 0.82, "mount": [4.739, -91.415, 93.537], "aim": [4.965, -90.712, 92.628], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 18, "beam": 76}}
    ]
  },
  {
    id: "west-alley",
    name: "老村西巷",
    center: [-77.642, 90.658, 100.777],
    camera: {"position": [-88.978, 94.586, 102.675], "yaw": -1.86528, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "west-alley:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-83.69, 92.828, 100.874], "height": 0.82, "mount": [-83.69, 92.828, 101.694], "aim": [-83.114, 93.03, 100.901], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 71, "beam": 76}},
      {"id": "west-alley:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [-78.387, 90.889, 100.772], "height": 3.45, "mount": [-78.387, 90.889, 104.222], "aim": [-78.309, 90.937, 100.779], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 59, "beam": 88}},
      {"id": "west-alley:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [-71.627, 88.605, 100.638], "height": 0.82, "mount": [-71.627, 88.605, 101.458], "aim": [-71.503, 88.007, 100.651], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 168, "beam": 76}}
    ]
  },
  {
    id: "central-alley",
    name: "老村中巷",
    center: [-13.718, 90.379, 99.381],
    camera: {"position": [-2.986, 100.428, 100.968], "yaw": 2.29099, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "central-alley:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-20.525, 84.77, 99.494], "height": 0.82, "mount": [-20.525, 84.77, 100.314], "aim": [-19.857, 84.659, 99.464], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 99, "beam": 76}},
      {"id": "central-alley:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [-13.439, 89.58, 99.289], "height": 3.45, "mount": [-13.439, 89.58, 102.739], "aim": [-13.451, 89.681, 99.296], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 353, "beam": 88}},
      {"id": "central-alley:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [-7.607, 96.163, 99.377], "height": 0.82, "mount": [-7.607, 96.163, 100.197], "aim": [-7.846, 96.796, 99.383], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 339, "beam": 76}}
    ]
  },
  {
    id: "central-square",
    name: "中部院坪",
    center: [-2.508, 27.458, 95.708],
    camera: {"position": [-9.244, 38.203, 98.291], "yaw": -2.56824, "pitch": -0.076},
    recommended: ["bollard", "street", "pendant"],
    fixtures: [
      {"id": "central-square:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-6.902, 33.122, 96.068], "height": 0.82, "mount": [-6.902, 33.122, 96.888], "aim": [-5.844, 33.178, 96.064], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 87, "beam": 76}},
      {"id": "central-square:2", "name": "中段挑臂路灯", "kind": "street", "ground": [-2.825, 28.181, 95.604], "height": 3.8, "mount": [-2.825, 28.181, 99.404], "aim": [-1.841, 28.574, 95.605], "peak": 150, "defaults": {"enabled": true, "intensity": 62, "kelvin": 3200, "angle": 68, "beam": 76}},
      {"id": "central-square:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [-0.894, 20.717, 95.452], "height": 0.82, "mount": [-0.894, 20.717, 96.272], "aim": [0.161, 20.621, 95.456], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 95, "beam": 76}}
    ]
  },
  {
    id: "central-north",
    name: "老村北巷",
    center: [6.166, 104.47, 98.822],
    camera: {"position": [-11.049, 111.446, 102.136], "yaw": -2.22719, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "central-north:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-4.055, 105.364, 99.482], "height": 0.82, "mount": [-4.055, 105.364, 100.302], "aim": [-3.442, 105.586, 99.434], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 70, "beam": 76}},
      {"id": "central-north:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [5.721, 104.836, 98.758], "height": 3.45, "mount": [5.721, 104.836, 102.208], "aim": [5.766, 104.749, 98.759], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 153, "beam": 88}},
      {"id": "central-north:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [15.917, 103.673, 98.269], "height": 0.82, "mount": [15.917, 103.673, 99.089], "aim": [16.175, 103.075, 98.273], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 157, "beam": 76}}
    ]
  },
  {
    id: "central-west",
    name: "院前西巷",
    center: [-56.957, 18.11, 97.202],
    camera: {"position": [-73.105, 13.924, 100.519], "yaw": -1.48381, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "central-west:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-63.788, 14.084, 97.594], "height": 0.82, "mount": [-63.788, 14.084, 98.414], "aim": [-63.496, 14.762, 97.486], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 23, "beam": 76}},
      {"id": "central-west:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [-56.705, 17.163, 96.638], "height": 3.45, "mount": [-56.705, 17.163, 100.088], "aim": [-56.69, 17.273, 96.636], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 8, "beam": 88}},
      {"id": "central-west:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [-50.536, 21.572, 97.478], "height": 0.82, "mount": [-50.536, 21.572, 98.298], "aim": [-50.685, 22.295, 97.484], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 348, "beam": 76}}
    ]
  },
  {
    id: "waterfront",
    name: "塘南沿岸路",
    center: [65.82, -32.953, 92.719],
    camera: {"position": [53.485, -43.438, 94.77], "yaw": -0.82169, "pitch": -0.076},
    recommended: ["bollard", "street"],
    fixtures: [
      {"id": "waterfront:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [59.397, -38.227, 92.775], "height": 0.82, "mount": [59.397, -38.227, 93.595], "aim": [59.014, -37.138, 92.553], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 341, "beam": 76}},
      {"id": "waterfront:2", "name": "中段矮柱灯", "kind": "bollard", "ground": [65.307, -34.489, 92.785], "height": 0.82, "mount": [65.307, -34.489, 93.605], "aim": [65.019, -33.371, 92.57], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 346, "beam": 76}},
      {"id": "waterfront:3", "name": "后段挑臂路灯", "kind": "street", "ground": [73.691, -29.472, 93.014], "height": 3.8, "mount": [73.691, -29.472, 96.814], "aim": [73.427, -28.349, 93.034], "peak": 150, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3200, "angle": 347, "beam": 76}}
    ]
  },
  {
    id: "court-approach",
    name: "古宅南侧巷",
    center: [-46.414, -54.019, 95.892],
    camera: {"position": [-52.771, -38.997, 98.563], "yaw": -2.73552, "pitch": -0.076},
    recommended: ["bollard", "pendant", "wall"],
    fixtures: [
      {"id": "court-approach:1", "name": "前段矮柱灯", "kind": "bollard", "ground": [-50.173, -46.428, 96.295], "height": 0.82, "mount": [-50.173, -46.428, 97.115], "aim": [-49.483, -46.346, 96.29], "peak": 22, "defaults": {"enabled": true, "intensity": 76, "kelvin": 2700, "angle": 83, "beam": 76}},
      {"id": "court-approach:2", "name": "中段跨巷悬灯", "kind": "pendant", "ground": [-45.184, -54.296, 95.884], "height": 3.45, "mount": [-45.184, -54.296, 99.334], "aim": [-45.08, -54.298, 95.885], "peak": 110, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2800, "angle": 91, "beam": 88}},
      {"id": "court-approach:3", "name": "后段矮柱灯", "kind": "bollard", "ground": [-44.1, -61.031, 95.508], "height": 0.82, "mount": [-44.1, -61.031, 96.328], "aim": [-44.679, -61.414, 95.501], "peak": 22, "defaults": {"enabled": true, "intensity": 82, "kelvin": 2700, "angle": 237, "beam": 76}}
    ]
  }
];
