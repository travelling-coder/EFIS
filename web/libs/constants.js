// 一些固定点，用于角度校验

// 基本正北，垂直方向无明显倾斜，机身无明显倾斜
const d1 = {
    "protocolVersion": 5,
    "exerciseID": 1,
    "pduType": 1,
    "protocolFamily": 1,
    "timestamp": 1132932,
    "pduLength": 144,
    "padding": 0,
    "entityID": {
        "site": 1,
        "application": 1,
        "entity": 2
    },
    "forceId": 1,
    "numberOfArticulationParameters": 0,
    "entityType": {
        "entityKind": 1,
        "domain": 2,
        "country": 225,
        "category": 1,
        "subcategory": 5,
        "spec": 0,
        "extra": 0
    },
    "alternativeEntityType": {
        "entityKind": 0,
        "domain": 0,
        "country": 0,
        "category": 0,
        "subcategory": 0,
        "spec": 0,
        "extra": 0
    },
    "entityLinearVelocity": {
        "x": 62.17665481567383,
        "y": 19.84618377685547,
        "z": 166.97586059570312
    },
    "entityLocation": {
        "x": -5525519.270273542,
        "y": -2213784.4814153574,
        "z": 2303462.241741726
    },
    "entityOrientation": {
        "psi": 0.24899429082870483,
        "theta": -1.2266805171966553,
        "phi": -3.0187509059906006
    },
    "entityAppearance": 4194304,
    "deadReckoningParameters": {
        "deadReckoningAlgorithm": 4,
        "otherParameters": [
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0
        ],
        "entityLinearAcceleration": {
            "x": 0.02644417993724346,
            "y": -0.11827115714550018,
            "z": -0.2353152185678482
        },
        "entityAngularVelocity": {
            "x": 0,
            "y": 0,
            "z": 0
        }
    },
    "marking": {
        "characterSet": 0,
        "characters": [
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0
        ]
    },
    "capabilities": 0,
    "articulationParameters": []
}

// heading: 35 pitch: 32 roll: 123
const d2 = {
    "protocolVersion": 5,
    "exerciseID": 1,
    "pduType": 1,
    "protocolFamily": 1,
    "timestamp": 65974898,
    "pduLength": 144,
    "padding": 0,
    "entityID": {
        "site": 1,
        "application": 1,
        "entity": 2
    },
    "forceId": 1,
    "numberOfArticulationParameters": 0,
    "entityType": {
        "entityKind": 1,
        "domain": 2,
        "country": 225,
        "category": 1,
        "subcategory": 5,
        "spec": 0,
        "extra": 0
    },
    "alternativeEntityType": {
        "entityKind": 0,
        "domain": 0,
        "country": 0,
        "category": 0,
        "subcategory": 0,
        "spec": 0,
        "extra": 0
    },
    "entityLinearVelocity": {
        "x": 140.22691345214844,
        "y": 95.84186553955078,
        "z": 73.88520050048828
    },
    "entityLocation": {
        "x": -5519402.592330924,
        "y": -2211124.2492422336,
        "z": 2312565.8800465474
    },
    "entityOrientation": {
        "psi": -1.6514339447021484,
        "theta": -0.9973973631858826,
        "phi": 0.7594968676567078
    },
    "entityAppearance": 4194304,
    "deadReckoningParameters": {
        "deadReckoningAlgorithm": 4,
        "otherParameters": [
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0
        ],
        "entityLinearAcceleration": {
            "x": 20.82360076904297,
            "y": -125.17371368408203,
            "z": -1.8557835817337036
        },
        "entityAngularVelocity": {
            "x": 0,
            "y": 0,
            "z": 0
        }
    },
    "marking": {
        "characterSet": 0,
        "characters": [
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0
        ]
    },
    "capabilities": 0,
    "articulationParameters": []
}

// heading: 0 pitch: 20 roll: -0
const d3 = {
    "protocolVersion": 5,
    "exerciseID": 1,
    "pduType": 1,
    "protocolFamily": 1,
    "timestamp": 30327240,
    "pduLength": 144,
    "padding": 0,
    "entityID": {
        "site": 1,
        "application": 1,
        "entity": 2
    },
    "forceId": 1,
    "numberOfArticulationParameters": 0,
    "entityType": {
        "entityKind": 1,
        "domain": 2,
        "country": 225,
        "category": 1,
        "subcategory": 5,
        "spec": 0,
        "extra": 0
    },
    "alternativeEntityType": {
        "entityKind": 0,
        "domain": 0,
        "country": 0,
        "category": 0,
        "subcategory": 0,
        "spec": 0,
        "extra": 0
    },
    "entityLinearVelocity": {
        "x": 3.471078634262085,
        "y": 0.005139339715242386,
        "z": 32.88929748535156
    },
    "entityLocation": {
        "x": 6385909.611735738,
        "y": -0.01587247463347664,
        "z": 1644.1340460971032
    },
    "entityOrientation": {
        "psi": 0.0004889557603746653,
        "theta": -1.2118124961853027,
        "phi": -0.0005440464010462165
    },
    "entityAppearance": 4194304,
    "deadReckoningParameters": {
        "deadReckoningAlgorithm": 4,
        "otherParameters": [
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0
        ],
        "entityLinearAcceleration": {
            "x": -6.748968124389648,
            "y": 0.00031637022038921714,
            "z": 1.9067548513412476
        },
        "entityAngularVelocity": {
            "x": 0,
            "y": 0,
            "z": 0
        }
    },
    "marking": {
        "characterSet": 0,
        "characters": [
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            0
        ]
    },
    "capabilities": 0,
    "articulationParameters": []
}