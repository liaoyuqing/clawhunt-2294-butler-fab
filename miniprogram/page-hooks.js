exports.FAB_PROBE_METHOD = void 0;
exports.setBehaviorsComparator = setBehaviorsComparator;
exports.injectFabBehavior = injectFabBehavior;
exports.__resetFabInjection = __resetFabInjection;
const butler_fab_behavior_1 = require("./behaviors/butler-fab-behavior");
/**
 * 注入用的就是模块里那份 Behavior 实例本身。
 * 构建产物是 CommonJS：`exports.default = resolveDefaultExport(exports.butlerFabBehavior)`，
 * 在没有 Behavior 构造器的单测环境里两者是同一个纯定义对象，在真机里是同一个构造结果——
 * 统一取具名导出，避免经过一层包装对象导致页面拿到的 behaviors 项不是 Behavior。
 */
const behavior = butler_fab_behavior_1.butlerFabBehavior;
/** 诊断入口的实现（顶层函数，便于在调试器里直接调用） */
function butlerFabProbe() {
    return (0, butler_fab_behavior_1.buildFabProbeSnapshot)(this);
}
let installed = false;
let sameBehaviors = (a, b) => a === b;
/** 仅测试用：替换“两个 Behavior 是否相同”的判定（线上按引用比较） */
function setBehaviorsComparator(fn) {
    sameBehaviors = fn || ((a, b) => a === b);
}
function mergeBehaviors(options) {
    const existing = Array.isArray(options.behaviors) ? options.behaviors : [];
    if (existing.some((item) => sameBehaviors(item, behavior)))
        return options;
    return { ...options, behaviors: [behavior, ...existing] };
}
/** 诊断入口名：自动化脚本通过它一次拿到页面与组件状态（只读） */
exports.FAB_PROBE_METHOD = '__butlerFabProbe';
function withProbe(options) {
    const merged = mergeBehaviors(options || {});
    if (typeof merged[exports.FAB_PROBE_METHOD] === 'function')
        return merged;
    return { ...merged, [exports.FAB_PROBE_METHOD]: butlerFabProbe };
}
function injectFabBehavior() {
    if (installed)
        return;
    const g = globalThis;
    if (typeof g.Page !== 'function')
        return;
    const rawPage = g.Page;
    g.Page = function pageWithButlerFab(options) {
        return rawPage.call(this, withProbe(options || {}));
    };
    // 调试器 / 自动化脚本可以直接 getApp().__butlerInjected 判断注入是否生效
    g.__butlerPageWrapped = true;
    installed = true;
}
/** 仅测试用：还原 Page 构造器 */
function __resetFabInjection() {
    installed = false;
    sameBehaviors = (a, b) => a === b;
}
