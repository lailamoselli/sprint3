const dadosApresentacao = {
  "toro_contas": [
    {
      "id": "toro-user-demo",
      "role": "usuario",
      "email": "toro",
      "demo": true
    },
    {
      "id": "toro-admin-demo",
      "role": "defesa-civil",
      "email": "toro",
      "demo": true
    }
  ],
  "toro_alertas": [
    {
      "id": "demo-alerta-0",
      "titulo": "Alagamento",
      "tipo": "inundacao",
      "severidade": "emergencia",
      "bairro": "Eldorado",
      "cidade": "Contagem/MG",
      "descricao": "acúmulo de água na via.",
      "dataHora": "2026-12-01T06:03:13.803Z",
      "latitude": -19.941,
      "longitude": -44.047,
      "ativo": true,
      "validadoDefesaCivil": true,
      "demo": true
    },
    {
      "id": "demo-alerta-1",
      "titulo": "Risco estrutural",
      "tipo": "outros",
      "severidade": "alerta",
      "bairro": "Água Branca",
      "cidade": "Contagem/MG",
      "descricao": "vistoria preventiva de estrutura.",
      "dataHora": "2026-12-01T06:03:13.803Z",
      "latitude": -19.934,
      "longitude": -44.032,
      "ativo": true,
      "validadoDefesaCivil": true,
      "demo": true
    },
    {
      "id": "demo-alerta-2",
      "titulo": "Monitoramento preventivo",
      "tipo": "ambiental",
      "severidade": "atencao",
      "bairro": "Centro",
      "cidade": "Contagem/MG",
      "descricao": "acompanhamento de área sem alteração grave.",
      "dataHora": "2026-12-01T06:03:13.803Z",
      "latitude": -19.931,
      "longitude": -44.084,
      "ativo": true,
      "validadoDefesaCivil": true,
      "demo": true
    }
  ],
  "toro_ocorrencias_v2": [
    {
      "id": "demo-oc-0",
      "ownerId": "toro-user-demo",
      "type": "Alagamento",
      "location": "Av. João César de Oliveira (referência), Eldorado, Contagem/MG",
      "date": "2026-12-01T06:03:13.803Z",
      "createdAt": "2026-12-01T06:03:13.803Z",
      "updatedAt": "2026-12-01T06:03:13.803Z",
      "risk": "Crítico",
      "description": "água acumulada na rua.",
      "latitude": -19.939999999999998,
      "longitude": -44.046,
      "status": "Recebida",
      "validacao": "Pendente",
      "historico": [
        {
          "data": "2026-12-01T06:03:13.803Z",
          "texto": "Registro recebido "
        }
      ],
      "demo": true
    },
    {
      "id": "demo-oc-1",
      "ownerId": "toro-user-demo",
      "type": "Risco estrutural",
      "location": "Rua de referência, Água Branca (endereço), Contagem/MG",
      "date": "2026-12-01T06:03:13.803Z",
      "createdAt": "2026-12-01T06:03:13.803Z",
      "updatedAt": "2026-12-01T06:03:13.803Z",
      "risk": "Moderado",
      "description": "fissura observada em muro.",
      "latitude": -19.933,
      "longitude": -44.031,
      "status": "Em análise",
      "validacao": "Validada",
      "historico": [
        {
          "data": "2026-12-01T06:03:13.803Z",
          "texto": "Registro recebido "
        },
        {
          "data": "2026-12-01T06:03:13.803Z",
          "texto": "Validação: Validada "
        },
        {
          "data": "2026-12-01T06:03:13.803Z",
          "texto": "Status: Em análise"
        }
      ],
      "demo": true
    },
    {
      "id": "demo-oc-2",
      "ownerId": "toro-user-demo",
      "type": "Queda de árvore",
      "location": "Praça da Matriz (referência), Centro, Contagem/MG",
      "date": "2026-12-01T06:03:13.803Z",
      "createdAt": "2026-12-01T06:03:13.803Z",
      "updatedAt": "2026-12-01T06:03:13.803Z",
      "risk": "Baixo",
      "description": "galhos retirados da via.",
      "latitude": -19.93,
      "longitude": -44.083000000000006,
      "status": "Concluída",
      "validacao": "Validada",
      "historico": [
        {
          "data": "2026-12-01T06:03:13.803Z",
          "texto": "Registro recebido "
        },
        {
          "data": "2026-12-01T06:03:13.803Z",
          "texto": "Validação: Validada "
        },
        {
          "data": "2026-12-01T06:03:13.803Z",
          "texto": "Status: Concluída"
        }
      ],
      "demo": true
    }
  ],
  "toro_perfis": {
    "toro-user-demo": {
      "profile": {
        "name": "Marina ",
        "email": "toro-user-demo@example.invalid",
        "phone": "(31) 00000-0000",
        "photo": ""
      },
      "regions": [
        {
          "id": "demo-eldorado",
          "name": "Minha residência",
          "address": "Av. João César de Oliveira (referência), Eldorado",
          "bairro": "Eldorado",
          "city": "Contagem",
          "state": "MG",
          "latitude": -19.941,
          "longitude": -44.047,
          "primary": true,
          "alertsEnabled": true,
          "demo": true
        },
        {
          "id": "demo-agua",
          "name": "Casa dos meus pais",
          "address": "Rua de referência, Água Branca (endereço)",
          "bairro": "Água Branca",
          "city": "Contagem",
          "state": "MG",
          "latitude": -19.934,
          "longitude": -44.032,
          "alertsEnabled": true,
          "demo": true
        },
        {
          "id": "demo-centro",
          "name": "Trabalho",
          "address": "Praça da Matriz (referência), Centro",
          "bairro": "Centro",
          "city": "Contagem",
          "state": "MG",
          "latitude": -19.931,
          "longitude": -44.084,
          "alertsEnabled": true,
          "demo": true
        }
      ],
      "notifications": {
        "nMaster": true,
        "nSound": false,
        "nRadius": "1",
        "nTime": "08:00",
        "nRegionMode": "all"
      }
    },
    "toro-admin-demo": {
      "profile": {
        "name": "Agente Toró ",
        "email": "toro-admin-demo@example.invalid",
        "phone": "(31) 00000-0000",
        "photo": "",
        "agency": "Defesa Civil",
        "registration": "DEMO-001"
      },
      "regions": [
        {
          "id": "demo-eldorado",
          "name": "Minha residência",
          "address": "Av. João César de Oliveira (referência), Eldorado",
          "bairro": "Eldorado",
          "city": "Contagem",
          "state": "MG",
          "latitude": -19.941,
          "longitude": -44.047,
          "primary": true,
          "alertsEnabled": true,
          "demo": true
        },
        {
          "id": "demo-agua",
          "name": "Casa dos meus pais",
          "address": "Rua de referência, Água Branca (endereço)",
          "bairro": "Água Branca",
          "city": "Contagem",
          "state": "MG",
          "latitude": -19.934,
          "longitude": -44.032,
          "alertsEnabled": true,
          "demo": true
        },
        {
          "id": "demo-centro",
          "name": "Trabalho",
          "address": "Praça da Matriz (referência), Centro",
          "bairro": "Centro",
          "city": "Contagem",
          "state": "MG",
          "latitude": -19.931,
          "longitude": -44.084,
          "alertsEnabled": true,
          "demo": true
        }
      ],
      "notifications": {
        "nMaster": true,
        "nSound": false,
        "nRadius": "1",
        "nTime": "08:00",
        "nRegionMode": "all"
      }
    }
  },
  "toro_notificacoes": [
    {
      "id": "toro-user-demo-demo-alerta-0",
      "dest": "toro-user-demo",
      "kind": "alerta",
      "ref": "demo-alerta-0",
      "title": "Alagamento",
      "msg": "acúmulo de água na via.",
      "date": "2026-12-01T06:03:13.803Z",
      "read": false,
      "severity": "emergencia",
      "demo": true
    },
    {
      "id": "toro-user-demo-demo-alerta-1",
      "dest": "toro-user-demo",
      "kind": "alerta",
      "ref": "demo-alerta-1",
      "title": "Risco estrutural",
      "msg": "vistoria preventiva de estrutura.",
      "date": "2026-12-01T06:03:13.803Z",
      "read": false,
      "severity": "alerta",
      "demo": true
    },
    {
      "id": "toro-user-demo-demo-alerta-2",
      "dest": "toro-user-demo",
      "kind": "alerta",
      "ref": "demo-alerta-2",
      "title": "Monitoramento preventivo",
      "msg": "acompanhamento de área sem alteração grave.",
      "date": "2026-12-01T06:03:13.803Z",
      "read": false,
      "severity": "atencao",
      "demo": true
    },
    {
      "id": "toro-user-demo-demo-oc-0",
      "dest": "toro-user-demo",
      "kind": "ocorrencia",
      "ref": "demo-oc-0",
      "title": "Alagamento",
      "msg": "Recebida",
      "date": "2026-12-01T06:03:13.803Z",
      "read": false,
      "demo": true
    },
    {
      "id": "toro-user-demo-demo-oc-1",
      "dest": "toro-user-demo",
      "kind": "ocorrencia",
      "ref": "demo-oc-1",
      "title": "Risco estrutural",
      "msg": "Em análise",
      "date": "2026-12-01T06:03:13.803Z",
      "read": false,
      "demo": true
    },
    {
      "id": "toro-user-demo-demo-oc-2",
      "dest": "toro-user-demo",
      "kind": "ocorrencia",
      "ref": "demo-oc-2",
      "title": "Queda de árvore",
      "msg": "Concluída",
      "date": "2026-12-01T06:03:13.803Z",
      "read": true,
      "demo": true
    },
    {
      "id": "toro-admin-demo-demo-alerta-0",
      "dest": "toro-admin-demo",
      "kind": "alerta",
      "ref": "demo-alerta-0",
      "title": "Alagamento",
      "msg": "acúmulo de água na via.",
      "date": "2026-12-01T06:03:13.803Z",
      "read": false,
      "severity": "emergencia",
      "demo": true
    },
    {
      "id": "toro-admin-demo-demo-alerta-1",
      "dest": "toro-admin-demo",
      "kind": "alerta",
      "ref": "demo-alerta-1",
      "title": "Risco estrutural",
      "msg": "vistoria preventiva de estrutura.",
      "date": "2026-12-01T06:03:13.803Z",
      "read": false,
      "severity": "alerta",
      "demo": true
    },
    {
      "id": "toro-admin-demo-demo-alerta-2",
      "dest": "toro-admin-demo",
      "kind": "alerta",
      "ref": "demo-alerta-2",
      "title": "Monitoramento preventivo",
      "msg": "acompanhamento de área sem alteração grave.",
      "date": "2026-12-01T06:03:13.803Z",
      "read": false,
      "severity": "atencao",
      "demo": true
    },
    {
      "id": "toro-admin-demo-demo-oc-0",
      "dest": "toro-admin-demo",
      "kind": "ocorrencia",
      "ref": "demo-oc-0",
      "title": "Alagamento",
      "msg": "Recebida",
      "date": "2026-12-01T06:03:13.803Z",
      "read": false,
      "demo": true
    },
    {
      "id": "toro-admin-demo-demo-oc-1",
      "dest": "toro-admin-demo",
      "kind": "ocorrencia",
      "ref": "demo-oc-1",
      "title": "Risco estrutural",
      "msg": "Em análise",
      "date": "2026-12-01T06:03:13.803Z",
      "read": false,
      "demo": true
    },
    {
      "id": "toro-admin-demo-demo-oc-2",
      "dest": "toro-admin-demo",
      "kind": "ocorrencia",
      "ref": "demo-oc-2",
      "title": "Queda de árvore",
      "msg": "Concluída",
      "date": "2026-12-01T06:03:13.803Z",
      "read": true,
      "demo": true
    }
  ],
  "toro_abrigos": [
    {
      "id": "abrigo-101",
      "tipo": "abrigo",
      "severidade": "abrigo",
      "bairro": "Savassi",
      "cidade": "Belo Horizonte/MG",
      "descricao": "Ponto de abrigo não confirmado.",
      "dataHora": "2026-10-08T08:00:00",
      "validadoDefesaCivil": false,
      "ativo": true,
      "latitude": -19.935,
      "longitude": -43.935
    },
    {
      "id": "abrigo-102",
      "tipo": "abrigo",
      "severidade": "abrigo",
      "bairro": "Eldorado",
      "cidade": "Contagem/MG",
      "descricao": "Ponto de abrigo não confirmado.",
      "dataHora": "2026-10-08T08:00:00",
      "validadoDefesaCivil": false,
      "ativo": true,
      "latitude": -19.934,
      "longitude": -44.05
    }
  ],
  "legacyDemoSignatures": [
    {
      "id": 1,
      "tipo": "inundacao",
      "severidade": "emergencia",
      "bairro": "Cidade Industrial",
      "cidade": "Contagem/MG",
      "descricao": "Risco de enchente nas próximas 2 horas. Evite áreas baixas.",
      "dataHora": "2026-10-08T21:40:00",
      "validadoDefesaCivil": true,
      "ativo": true,
      "latitude": -19.9467,
      "longitude": -44.09
    },
    {
      "id": 2,
      "tipo": "geologico",
      "severidade": "alerta",
      "bairro": "Bairro Amazonas",
      "cidade": "Contagem/MG",
      "descricao": "Risco de deslizamento em encostas. Fique atento.",
      "dataHora": "2026-10-08T18:15:00",
      "validadoDefesaCivil": true,
      "ativo": true,
      "latitude": -19.93,
      "longitude": -44.07
    },
    {
      "id": 3,
      "tipo": "ambiental",
      "severidade": "atencao",
      "bairro": "Região Norte",
      "cidade": "Belo Horizonte/MG",
      "descricao": "Monitoramento de barragem. Acompanhe atualizações.",
      "dataHora": "2026-10-07T09:30:00",
      "validadoDefesaCivil": true,
      "ativo": true,
      "latitude": -19.85,
      "longitude": -43.94
    },
    {
      "id": 4,
      "tipo": "inundacao",
      "severidade": "alerta",
      "bairro": "Eldorado",
      "cidade": "Contagem/MG",
      "descricao": "Chuva forte prevista. Possível acúmulo de água em vias.",
      "dataHora": "2026-10-08T15:05:00",
      "validadoDefesaCivil": true,
      "ativo": true,
      "latitude": -19.939,
      "longitude": -44.045
    },
    {
      "id": 5,
      "tipo": "geologico",
      "severidade": "atencao",
      "bairro": "Vale do Jatobá",
      "cidade": "Belo Horizonte/MG",
      "descricao": "Alerta encerrado: risco de deslizamento normalizado.",
      "dataHora": "2026-10-05T10:00:00",
      "validadoDefesaCivil": true,
      "ativo": false,
      "latitude": -19.97,
      "longitude": -44.01
    }
  ]
};
try { localStorage.setItem("toro_db_inicial_v1", JSON.stringify(dadosApresentacao)); } catch (e) { console.error(e); }
