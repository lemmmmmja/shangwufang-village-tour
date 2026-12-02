// Virtual lighting design anchors on the Shangwufang photogrammetric survey.
// Source coordinates are [east, north, elevation], in metres.
window.VILLAGE_LIGHTING_ZONES = [
  {
    id: "historic-house",
    name: "古宅街巷",
    center: [-4, -23.8, 94.65],
    camera: {"position": [0, -15, 95.782765337], "yaw": 2.705, "pitch": -0.037},
    fixtures: [
      {"name": "古宅入口壁灯", "kind": "wall", "mount": [-4.53, -24.52, 96.83], "aim": [-4.699, -23.655, 94.096], "peak": 80, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 349, "beam": 74}},
      {"name": "台阶低位灯", "kind": "low", "mount": [-8.8, -22.34, 94.94], "aim": [-8.061, -22.317, 94.295], "peak": 15, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 88, "beam": 64}},
      {"name": "巷口杆灯", "kind": "pole", "mount": [0.25, -26.82, 97.86], "aim": [1.027, -28.245, 94.023], "peak": 155, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 151, "beam": 72}}
    ]
  },
  {
    id: "courtyard",
    name: "古院巷口",
    center: [-17.0, -40.333, 95.147],
    camera: {"position": [-14.307, -33.25, 96.816], "yaw": 2.77398, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-16.122, -36.341, 97.599], "aim": [-15.7, -37.0, 95.158], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 147, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-17.503, -39.401, 96.007], "aim": [-17.0, -40.0, 95.155], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 140, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-18.858, -43.451, 97.934], "aim": [-18.3, -44.0, 95.129], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 135, "beam": 80}}
    ]
  },
  {
    id: "plaza",
    name: "北广场",
    center: [14.333, -7.667, 94.238],
    camera: {"position": [10.015, -14.473, 95.762], "yaw": -0.58768, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [11.396, -11.425, 96.592], "aim": [12.0, -11.0, 94.15], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 55, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [15.212, -8.707, 95.045], "aim": [15.0, -8.0, 94.211], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 343, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [16.546, -4.497, 97.144], "aim": [16.0, -4.0, 94.352], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 312, "beam": 80}}
    ]
  },
  {
    id: "north-road",
    name: "北侧街道",
    center: [-10.515, 170.181, 104.386],
    camera: {"position": [-26.53, 161.607, 107.199], "yaw": -1.04875, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-20.243, 163.032, 108.755], "aim": [-20.658, 165.019, 105.383], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 348, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-9.572, 168.964, 105.575], "aim": [-10.248, 170.879, 104.532], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 341, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-1.695, 176.38, 106.866], "aim": [-0.64, 174.646, 103.244], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 149, "beam": 80}}
    ]
  },
  {
    id: "northwest-pond",
    name: "西北塘边",
    center: [-66.032, 150.928, 105.285],
    camera: {"position": [-81.506, 150.659, 107.489], "yaw": -1.55563, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-76.398, 151.522, 108.564], "aim": [-75.507, 150.789, 105.043], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 129, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-66.649, 151.889, 106.52], "aim": [-66.299, 150.789, 105.462], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 162, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-56.593, 150.094, 108.959], "aim": [-56.29, 151.207, 105.349], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 15, "beam": 80}}
    ]
  },
  {
    id: "north-junction",
    name: "北侧交会口",
    center: [82.635, 150.649, 102.236],
    camera: {"position": [73.027, 158.323, 103.967], "yaw": -2.47067, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [77.139, 150.115, 105.615], "aim": [78.632, 150.789, 102.185], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 66, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [80.889, 146.507, 103.254], "aim": [82.235, 147.44, 102.207], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 55, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [88.097, 152.468, 105.853], "aim": [87.039, 153.719, 102.316], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 320, "beam": 80}}
    ]
  },
  {
    id: "northeast-road",
    name: "东北进村路",
    center: [107.991, 168.228, 102.432],
    camera: {"position": [91.843, 157.067, 104.008], "yaw": -0.96165, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [100.62, 160.271, 105.579], "aim": [99.45, 162.508, 102.353], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 332, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [108.573, 165.685, 103.313], "aim": [107.457, 167.949, 102.416], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 334, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [115.406, 176.129, 106.244], "aim": [117.066, 174.227, 102.527], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 139, "beam": 80}}
    ]
  },
  {
    id: "north-upper-village",
    name: "北侧居住巷",
    center: [-54.021, 130.559, 103.279],
    camera: {"position": [-57.298, 145.123, 106.474], "yaw": -3.07539, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-55.866, 139.239, 106.611], "aim": [-56.69, 138.651, 104.096], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 234, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-57.64, 129.793, 103.992], "aim": [-56.69, 129.443, 103.187], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 110, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-49.526, 123.023, 105.351], "aim": [-48.683, 123.583, 102.553], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 56, "beam": 80}}
    ]
  },
  {
    id: "east-upper-lane",
    name: "东北支路",
    center: [129.344, 130.42, 100.499],
    camera: {"position": [119.869, 154.556, 103.314], "yaw": -2.75732, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [123.281, 142.03, 104.3], "aim": [125.073, 142.418, 100.885], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 78, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [127.263, 130.846, 101.459], "aim": [129.077, 131.117, 100.438], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 81, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [132.069, 117.445, 103.806], "aim": [133.881, 117.724, 100.175], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 81, "beam": 80}}
    ]
  },
  {
    id: "east-crossing",
    name: "东北横街",
    center: [139.486, 89.263, 99.834],
    camera: {"position": [155.818, 85.54, 101.028], "yaw": 1.33484, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [126.541, 90.332, 103.235], "aim": [127.075, 91.355, 99.847], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 28, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [139.027, 89.041, 101.048], "aim": [139.486, 90.1, 100.046], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 23, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [151.243, 85.382, 103.286], "aim": [151.897, 86.333, 99.61], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 35, "beam": 80}}
    ]
  },
  {
    id: "east-pond",
    name: "塘畔主路北段",
    center: [79.165, 77.683, 99.573],
    camera: {"position": [80.233, 91.355, 101.909], "yaw": 3.00651, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [76.876, 87.208, 103.463], "aim": [79.032, 86.333, 100.0], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 112, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [76.732, 78.312, 100.702], "aim": [79.032, 77.962, 99.571], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 99, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [77.119, 69.004, 102.85], "aim": [79.432, 68.754, 99.148], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 96, "beam": 80}}
    ]
  },
  {
    id: "east-mid-road",
    name: "塘畔主路中段",
    center: [81.968, 37.642, 97.938],
    camera: {"position": [80.233, 61.639, 100.576], "yaw": -3.08102, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [78.422, 50.61, 101.983], "aim": [80.633, 50.338, 98.547], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 97, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [83.989, 38.765, 99.16], "aim": [81.834, 38.2, 98.107], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 255, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [81.21, 24.482, 100.805], "aim": [83.436, 24.388, 97.16], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 92, "beam": 80}}
    ]
  },
  {
    id: "east-housing",
    name: "东侧居住街",
    center: [109.86, 54.523, 96.452],
    camera: {"position": [92.33, 63.195, 100.189], "yaw": -2.02326, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [99.143, 60.857, 99.999], "aim": [99.45, 59.546, 96.596], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 167, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [109.429, 53.883, 97.357], "aim": [110.26, 54.942, 96.305], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 38, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [118.893, 48.155, 100.085], "aim": [119.869, 49.082, 96.456], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 46, "beam": 80}}
    ]
  },
  {
    id: "east-end",
    name: "东侧村缘",
    center: [178.188, 25.644, 94.231],
    camera: {"position": [167.248, 31.611, 96.722], "yaw": -2.00185, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [169.902, 29.944, 98.267], "aim": [171.115, 30.248, 94.785], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 76, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [177.348, 24.441, 95.086], "aim": [178.321, 25.225, 94.064], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 51, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [184.24, 20.578, 97.464], "aim": [185.127, 21.458, 93.843], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 45, "beam": 80}}
    ]
  },
  {
    id: "east-south-lane",
    name: "东南居住巷",
    center: [110.927, -57.786, 92.507],
    camera: {"position": [95.847, -45.927, 94.648], "yaw": -2.23809, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [102.563, -53.106, 95.225], "aim": [103.454, -52.624, 92.754], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 62, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [109.375, -58.975, 92.617], "aim": [110.26, -58.484, 91.737], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 61, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [119.12, -61.24, 95.839], "aim": [119.068, -62.251, 93.03], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 183, "beam": 80}}
    ]
  },
  {
    id: "southeast-fields",
    name: "东南田边巷",
    center: [165.376, -102.989, 89.214],
    camera: {"position": [145.672, -110.43, 90.586], "yaw": -1.21941, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [152.969, -108.411, 91.536], "aim": [153.098, -107.454, 89.091], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 8, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [165.828, -104.649, 90.063], "aim": [165.91, -103.687, 89.222], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 5, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [177.227, -98.787, 92.104], "aim": [177.12, -97.827, 89.328], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 354, "beam": 80}}
    ]
  },
  {
    id: "south-gate",
    name: "南端主路",
    center: [95.58, -180.839, 91.19],
    camera: {"position": [96.247, -209.16, 93.895], "yaw": 0.01617, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [94.639, -194.806, 95.143], "aim": [96.648, -194.511, 91.842], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 82, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [98.256, -179.323, 92.047], "aim": [96.247, -179.025, 91.055], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 278, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [95.872, -168.855, 94.322], "aim": [93.845, -168.98, 90.673], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 266, "beam": 80}}
    ]
  },
  {
    id: "south-edge",
    name: "南侧横巷",
    center: [133.08, -160.47, 89.282],
    camera: {"position": [149.478, -159.436, 90.654], "yaw": 1.6231, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [120.343, -162.527, 92.029], "aim": [120.669, -161.865, 89.558], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 26, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [132.843, -160.471, 90.086], "aim": [133.08, -159.772, 89.282], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 19, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [145.142, -160.422, 91.814], "aim": [145.492, -159.772, 89.007], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 28, "beam": 80}}
    ]
  },
  {
    id: "south-middle",
    name: "南侧院落支路",
    center: [70.624, -160.888, 90.471],
    camera: {"position": [51.807, -153.912, 92.727], "yaw": -1.91923, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [61.349, -156.39, 93.061], "aim": [61.416, -157.261, 90.587], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 176, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [69.998, -161.635, 91.266], "aim": [70.624, -161.027, 90.426], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 46, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [79.23, -165.008, 93.216], "aim": [79.833, -164.376, 90.401], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 44, "beam": 80}}
    ]
  },
  {
    id: "southwest-court",
    name: "西南院坪",
    center: [-44.946, -142.611, 101.564],
    camera: {"position": [-61.561, -134.922, 102.23], "yaw": -1.94929, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-54.638, -137.264, 104.458], "aim": [-53.487, -137.17, 101.065], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 85, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-45.555, -143.363, 102.511], "aim": [-44.679, -142.611, 101.464], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 49, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-37.58, -148.766, 105.735], "aim": [-36.672, -148.053, 102.164], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 52, "beam": 80}}
    ]
  },
  {
    id: "southwest-road",
    name: "西南进村路",
    center: [-115.543, -132.566, 100.046],
    camera: {"position": [-127.629, -148.607, 100.617], "yaw": -0.63868, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-123.251, -145.348, 102.945], "aim": [-123.95, -143.867, 99.61], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 335, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-117.462, -131.534, 101.611], "aim": [-115.943, -132.148, 100.58], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 112, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-106.005, -122.793, 103.554], "aim": [-106.735, -121.684, 99.948], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 327, "beam": 80}}
    ]
  },
  {
    id: "west-entry",
    name: "西侧沿塘路",
    center: [-161.317, -55.414, 101.143],
    camera: {"position": [-177.999, -75.226, 103.492], "yaw": -0.67376, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-169.102, -66.133, 104.929], "aim": [-170.392, -64.762, 101.683], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 317, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-159.756, -57.132, 102.363], "aim": [-160.783, -55.554, 101.32], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 327, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-151.578, -47.38, 104.092], "aim": [-152.776, -45.927, 100.426], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 320, "beam": 80}}
    ]
  },
  {
    id: "western-housing",
    name: "西侧村巷",
    center: [-120.347, 3.879, 100.412],
    camera: {"position": [-129.535, 14.635, 102.739], "yaw": -2.4553, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-126.83, 9.065, 104.367], "aim": [-125.952, 9.739, 100.979], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 53, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-121.765, 3.444, 101.781], "aim": [-120.747, 3.879, 100.691], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 67, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-115.309, -2.519, 103.27], "aim": [-114.342, -1.98, 99.565], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 61, "beam": 80}}
    ]
  },
  {
    id: "southwest-lane",
    name: "西南横巷",
    center: [-79.243, -112.337, 100.181],
    camera: {"position": [-97.45, -110.678, 101.055], "yaw": -1.68367, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-90.021, -111.399, 102.278], "aim": [-89.519, -112.058, 99.827], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 143, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-79.891, -110.904, 101.064], "aim": [-79.51, -111.639, 100.229], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 153, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-69.161, -114.001, 103.287], "aim": [-68.701, -113.313, 100.488], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 34, "beam": 80}}
    ]
  },
  {
    id: "south-intersection",
    name: "南部巷道",
    center: [-2.642, -91.688, 92.755],
    camera: {"position": [-19.099, -92.323, 95.154], "yaw": -1.56443, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-11.434, -91.756, 95.418], "aim": [-11.049, -92.386, 92.947], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 149, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-2.22, -91.334, 93.541], "aim": [-1.841, -91.967, 92.689], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 149, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [4.739, -91.415, 95.516], "aim": [4.965, -90.712, 92.628], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 18, "beam": 80}}
    ]
  },
  {
    id: "west-alley",
    name: "老村西巷",
    center: [-77.642, 90.658, 100.777],
    camera: {"position": [-88.978, 94.586, 102.675], "yaw": -1.86528, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-83.69, 92.828, 103.324], "aim": [-83.114, 93.03, 100.901], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 71, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-78.83, 90.618, 101.581], "aim": [-78.309, 90.937, 100.779], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 59, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-71.627, 88.605, 103.438], "aim": [-71.503, 88.007, 100.651], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 168, "beam": 80}}
    ]
  },
  {
    id: "central-alley",
    name: "老村中巷",
    center: [-13.718, 90.379, 99.381],
    camera: {"position": [-2.986, 100.428, 100.968], "yaw": 2.29099, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-20.525, 84.77, 101.944], "aim": [-19.857, 84.659, 99.464], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 99, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-13.369, 89.009, 100.122], "aim": [-13.451, 89.681, 99.296], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 353, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-7.607, 96.163, 102.177], "aim": [-7.846, 96.796, 99.383], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 339, "beam": 80}}
    ]
  },
  {
    id: "central-square",
    name: "中部院坪",
    center: [-2.508, 27.458, 95.708],
    camera: {"position": [-9.244, 38.203, 98.291], "yaw": -2.56824, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-6.902, 33.122, 98.518], "aim": [-5.844, 33.178, 96.064], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 87, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-2.825, 28.181, 96.454], "aim": [-1.841, 28.574, 95.605], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 68, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-0.894, 20.717, 98.252], "aim": [0.161, 20.621, 95.456], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 95, "beam": 80}}
    ]
  },
  {
    id: "central-north",
    name: "老村北巷",
    center: [6.166, 104.47, 98.822],
    camera: {"position": [-11.049, 111.446, 102.136], "yaw": -2.22719, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-4.055, 105.364, 101.932], "aim": [-3.442, 105.586, 99.434], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 70, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [5.467, 105.328, 99.61], "aim": [5.766, 104.749, 98.759], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 153, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [15.917, 103.673, 101.069], "aim": [16.175, 103.075, 98.273], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 157, "beam": 80}}
    ]
  },
  {
    id: "central-west",
    name: "院前西巷",
    center: [-56.957, 18.11, 97.202],
    camera: {"position": [-73.105, 13.924, 100.519], "yaw": -1.48381, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-63.788, 14.084, 100.044], "aim": [-63.496, 14.762, 97.486], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 23, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-56.793, 16.542, 97.508], "aim": [-56.69, 17.273, 96.636], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 8, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-50.536, 21.572, 100.278], "aim": [-50.685, 22.295, 97.484], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 348, "beam": 80}}
    ]
  },
  {
    id: "waterfront",
    name: "塘南沿岸路",
    center: [65.82, -32.953, 92.719],
    camera: {"position": [53.485, -43.438, 94.77], "yaw": -0.82169, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [59.397, -38.227, 96.175], "aim": [59.014, -37.138, 92.553], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 341, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [65.307, -34.489, 93.835], "aim": [65.019, -33.371, 92.57], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 346, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [73.691, -29.472, 96.664], "aim": [73.427, -28.349, 93.034], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 347, "beam": 80}}
    ]
  },
  {
    id: "court-approach",
    name: "古宅南侧巷",
    center: [-46.414, -54.019, 95.892],
    camera: {"position": [-52.771, -38.997, 98.563], "yaw": -2.73552, "pitch": -0.076},
    fixtures: [
      {"name": "前段杆灯", "kind": "pole", "mount": [-50.173, -46.428, 98.745], "aim": [-49.483, -46.346, 96.29], "peak": 126, "defaults": {"enabled": true, "intensity": 76, "kelvin": 3000, "angle": 83, "beam": 78}},
      {"name": "中段低位灯", "kind": "low", "mount": [-45.774, -54.283, 96.74], "aim": [-45.08, -54.298, 95.885], "peak": 22, "defaults": {"enabled": true, "intensity": 62, "kelvin": 2700, "angle": 91, "beam": 66}},
      {"name": "后段杆灯", "kind": "pole", "mount": [-44.1, -61.031, 98.308], "aim": [-44.679, -61.414, 95.501], "peak": 152, "defaults": {"enabled": true, "intensity": 82, "kelvin": 3500, "angle": 237, "beam": 80}}
    ]
  }
];
