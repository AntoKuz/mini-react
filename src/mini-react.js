export function createElement(type, props, ...children) {
  return {
    type,
    props: props ?? {},
    children: children.flat().map((child) =>
      typeof child === 'object'
        ? child
        : { type: 'TEXT', props: { nodeValue: String(child) }, children: [] },
    ),
  }
}

function expand(node) {
  if (typeof node.type === 'function') {
    return expand(node.type({ ...node.props, children: node.children }))
  }
  return { ...node, children: node.children.map(expand) }
}

function createDom(node) {
  const dom =
    node.type === 'TEXT'
      ? document.createTextNode('')
      : document.createElement(node.type)
  setProps(dom, {}, node.props)
  node.children.forEach((child) => dom.appendChild(createDom(child)))
  node.dom = dom
  return dom
}

function setProps(dom, oldProps, newProps) {
  for (const key in { ...oldProps, ...newProps }) {
    if (oldProps[key] === newProps[key]) continue
    if (key.startsWith('on')) {
      const event = key.slice(2).toLowerCase()
      if (oldProps[key]) dom.removeEventListener(event, oldProps[key])
      if (newProps[key]) dom.addEventListener(event, newProps[key])
    } else {
      dom[key] = newProps[key] ?? ''
    }
  }
}

function changed(oldProps, newProps) {
  const keys = Object.keys({ ...oldProps, ...newProps })
  return keys.some((key) => oldProps[key] !== newProps[key])
}

function diff(parentDom, oldNode, newNode, patches) {
  if (!oldNode) {
    patches.push({ op: 'CREATE', parentDom, newNode })
  } else if (!newNode) {
    patches.push({ op: 'REMOVE', parentDom, oldNode })
  } else if (oldNode.type !== newNode.type) {
    patches.push({ op: 'REPLACE', parentDom, oldNode, newNode })
  } else {
    newNode.dom = oldNode.dom
    if (changed(oldNode.props, newNode.props)) {
      patches.push({ op: 'PROPS', oldNode, newNode })
    }
    const length = Math.max(oldNode.children.length, newNode.children.length)
    for (let i = 0; i < length; i++) {
      diff(newNode.dom, oldNode.children[i], newNode.children[i], patches)
    }
  }
  return patches
}

function commit(patches) {
  for (const { op, parentDom, oldNode, newNode } of patches) {
    if (op === 'CREATE') parentDom.appendChild(createDom(newNode))
    if (op === 'REMOVE') parentDom.removeChild(oldNode.dom)
    if (op === 'REPLACE') parentDom.replaceChild(createDom(newNode), oldNode.dom)
    if (op === 'PROPS') setProps(newNode.dom, oldNode.props, newNode.props)
  }
}

let root, element, tree
let hooks = []
let hookIndex = 0

export function render(app, container) {
  root = container
  element = app
  rerender()
}

function rerender() {
  hookIndex = 0
  const next = expand(element)
  commit(diff(root, tree, next, []))
  tree = next
}

export function useState(initial) {
  const i = hookIndex++
  if (!(i in hooks)) hooks[i] = initial
  const setState = (value) => {
    hooks[i] = value
    rerender()
  }
  return [hooks[i], setState]
}
