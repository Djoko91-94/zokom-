import { createElement, Fragment } from 'react'
import GuideLanguageMenu from './GuideLanguageMenu.jsx'

const reactAttributeNames = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  inputmode: 'inputMode',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  minlength: 'minLength',
  autocomplete: 'autoComplete',
  novalidate: 'noValidate',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
  cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing',
  srcset: 'srcSet',
  'http-equiv': 'httpEquiv',
  crossorigin: 'crossOrigin',
  autofocus: 'autoFocus',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
}

const booleanAttributes = new Set([
  'autofocus',
  'checked',
  'controls',
  'disabled',
  'hidden',
  'loop',
  'multiple',
  'muted',
  'novalidate',
  'open',
  'readonly',
  'required',
  'selected',
])

function parseStyle(value) {
  return Object.fromEntries(value.split(';').flatMap((rule) => {
    const separator = rule.indexOf(':')
    if (separator < 0) return []
    const property = rule.slice(0, separator).trim()
    const styleValue = rule.slice(separator + 1).trim()
    if (!property || !styleValue) return []
    const reactProperty = property.startsWith('--')
      ? property
      : property.replace(/-([a-z])/g, (_, character) => character.toUpperCase())
    return [[reactProperty, styleValue]]
  }))
}

function translateAttribute(name, value, pageCopy, commonAria) {
  const key = `@${name}:${value}`
  if (Object.prototype.hasOwnProperty.call(pageCopy, key)) return pageCopy[key]
  if (name === 'aria-label' && Object.prototype.hasOwnProperty.call(commonAria, value)) {
    return commonAria[value]
  }
  return value
}

function renderNode(node, key, pageCopy, commonAria, ui, isAppleMaps) {
  if (node.nodeType === Node.TEXT_NODE) {
    const original = node.nodeValue
    const source = original.trim()
    if (!source) return original
    const translated = Object.prototype.hasOwnProperty.call(pageCopy, source)
      ? pageCopy[source]
      : source
    const leadingWhitespace = original.match(/^\s*/)[0]
    const trailingWhitespace = original.match(/\s*$/)[0]
    return `${leadingWhitespace}${translated}${trailingWhitespace}`
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return null

  const tagName = node.tagName.toLowerCase()
  const props = {}
  for (const attribute of node.attributes) {
    const name = attribute.name.toLowerCase()
    if (name.startsWith('on')) continue

    const translatedValue = translateAttribute(name, attribute.value, pageCopy, commonAria)
    if (name === 'style') {
      props.style = parseStyle(translatedValue)
    } else if (booleanAttributes.has(name)) {
      const propertyName = reactAttributeNames[name] || name
      props[propertyName === 'checked' ? 'defaultChecked'
        : propertyName === 'selected' ? 'defaultSelected'
          : propertyName] = true
    } else if (name === 'value' && (tagName === 'input' || tagName === 'textarea')) {
      props.defaultValue = translatedValue
    } else {
      props[reactAttributeNames[name] || name] = translatedValue
    }
  }

  if (node.hasAttribute('data-map-query')) {
    const query = node.getAttribute('data-map-query').trim()
    const encodedQuery = encodeURIComponent(query)
    props.href = isAppleMaps
      ? `https://maps.apple.com/?q=${encodedQuery}`
      : `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`
    const mapLabel = isAppleMaps ? ui.mapApple : ui.mapGoogle
    const title = node.querySelector('strong')?.textContent.trim()
    const translatedTitle = title && Object.prototype.hasOwnProperty.call(pageCopy, title)
      ? pageCopy[title]
      : title || query
    props['aria-label'] = `${mapLabel}: ${translatedTitle}`
  }

  if (node.hasAttribute('data-map-cta')) {
    return createElement(tagName, { ...props, key }, isAppleMaps ? ui.mapApple : ui.mapGoogle)
  }

  const children = Array.from(node.childNodes, (child, index) =>
    renderNode(child, `${key}.${index}`, pageCopy, commonAria, ui, isAppleMaps))
  if (node.classList.contains('guide-topbar')) {
    children.push(createElement(GuideLanguageMenu, { key: `${key}.language-menu` }))
  }

  return createElement(tagName, { ...props, key }, ...children)
}

export function renderGuideHtml(html, pageCopy, commonAria, ui) {
  const template = document.createElement('template')
  template.innerHTML = html
  const isAppleMaps = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  const children = Array.from(template.content.childNodes, (node, index) =>
    renderNode(node, `guide.${index}`, pageCopy, commonAria, ui, isAppleMaps))

  return createElement(Fragment, null, ...children)
}
