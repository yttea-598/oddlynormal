// Restored dialogue beats from the 2026-12-02 delivery, retaining current symptom facts and IDs.
window.EncounterScript = [
 {id:'door-question',shot:'door',speaker:'？？？',text:'请问，里面有人吗？'},
 {id:'invite',speaker:'player',text:'有的，请进。'},
 {id:'door-eyes',speaker:'？？？',text:'您能先别看我的眼睛吗？'},
 {id:'surprise',shot:'look-down',speaker:'player',text:'……什么？'},
 {id:'snake-glasses',speaker:'？？？',text:'一会就好！我要给我的头发戴个眼镜。'},
 {id:'introduce',shot:'happy',speaker:'Vitra',text:'您好！我是 Vitra，一只美杜莎。'},
 {id:'greeting',speaker:'player',text:'您好……'},
 {id:'safe',shot:'neutral',speaker:'Vitra',text:'别担心，只要我戴着眼镜，您暂时还是安全的。'},
 {id:'sit',speaker:'player',text:'好的，Vitra，请坐。有什么我可以帮您的吗？'},
 {id:'goggles',insert:'goggles'},
 {id:'medicine-question',shot:'worried',speaker:'Vitra',text:'有什么药可以不再让我把别人变成石头吗？'},
 {id:'accident',shot:'worried',speaker:'Vitra',text:'上周产品展示会上，我头发的防护眼镜突然裂了。我的同事过来帮忙，刚好和它对上了眼……'},
 {id:'petrified',speaker:'player',text:'他被石化了？'},
 {id:'recovered',shot:'happy',speaker:'Vitra',text:'是的，不过他已经恢复了！'},
 {id:'assessment',shot:'sad',speaker:'Vitra',text:'公司要求我重新接受能力安全评估，在拿到新的证明之前，我不能继续负责现场项目。'},
 {id:'anxiety',shot:'worried',speaker:'Vitra',text:'我一想到会石化别人就好紧张，'},
 {id:'control',speaker:'player',text:'所以您希望用药物控制能力？'},
 {id:'cost',shot:'pointing',speaker:'Vitra',text:'我不想再伤害别人，而且我没那么多钱去买那么多副眼镜！我头上的每一条蛇都需要佩戴眼镜！'},
 {id:'treatment',shot:'neutral',speaker:'player',text:'我明白了。我们看看有哪些治疗方案。'},
 {id:'confirm-symptoms',speaker:'player',text:'我先确认一下你的情况。'}
];
window.MedicineChoices = [
 {id:'stabilizer',name:'稳定药',image:'assets/scene345/potion-green.png',effect:TreatmentRatings.stable[1].chart,harmony:TreatmentRatings.scores[1][0]},
 {id:'suppressant',name:'抑制药',image:'assets/scene345/potion-blue.png',effect:'预计降低能力强度。',harmony:TreatmentRatings.scores[1][1]}
];
