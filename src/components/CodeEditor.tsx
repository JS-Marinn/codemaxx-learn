import React, { useEffect, useRef } from 'react';
import { EditorState, StateEffect, StateField } from '@codemirror/state';
import {
  Decoration,
  type DecorationSet,
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  placeholder as cmPlaceholder,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { python } from '@codemirror/lang-python';
import {
  indentOnInput,
  bracketMatching,
  HighlightStyle,
  syntaxHighlighting,
} from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { autocompletion } from '@codemirror/autocomplete';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRun?: () => void;
  onSubmit?: () => void;
  readOnly?: boolean;
  enableAutocomplete?: boolean;
  errorLine?: number | null;
  placeholderText?: string;
}

const setErrorLineEffect = StateEffect.define<number | null>();

const errorLineField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    if (tr.docChanged) {
      return Decoration.none;
    }
    for (const eff of tr.effects) {
      if (eff.is(setErrorLineEffect)) {
        if (eff.value && eff.value >= 1 && eff.value <= tr.state.doc.lines) {
          const line = tr.state.doc.line(eff.value);
          return Decoration.set([Decoration.line({ class: 'cm-error-line' }).range(line.from)]);
        }
        return Decoration.none;
      }
    }
    return decorations;
  },
  provide: (f) => EditorView.decorations.from(f),
});

/**
 * Python-inspired crisp light syntax theme:
 * Python Blue keywords, warm gold-amber numbers/booleans, botanical green strings.
 */
const pymaxxLightHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#27557c', fontWeight: '600' },
  { tag: tags.operator, color: '#3776ab', fontWeight: '500' },
  { tag: [tags.number, tags.bool], color: '#b45309' },
  { tag: [tags.string, tags.special(tags.string)], color: '#15803d' },
  { tag: tags.comment, color: '#94a3b8', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#306998', fontWeight: '500' },
  { tag: tags.variableName, color: '#0f172a' },
  { tag: tags.null, color: '#7c3aed', fontWeight: '600' },
  { tag: tags.punctuation, color: '#64748b' },
]);

const pymaxxLightTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#ffffff',
      color: '#0f172a',
      height: '100%',
    },
    '.cm-scroller': {
      overflow: 'auto',
      paddingTop: '12px',
      paddingBottom: '12px',
    },
    '.cm-content': {
      paddingLeft: '8px',
      paddingRight: '16px',
      caretColor: '#306998',
    },
    '.cm-gutters': {
      backgroundColor: '#ffffff',
      color: '#cbd5e1',
      borderRight: 'none',
      paddingLeft: '10px',
      paddingRight: '8px',
      userSelect: 'none',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(55, 118, 171, 0.055)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'transparent',
      color: '#306998',
      fontWeight: '600',
    },
    '.cm-cursor': {
      borderLeftColor: '#306998',
      borderLeftWidth: '2px',
    },
    '.cm-placeholder': {
      color: '#94a3b8',
      fontStyle: 'italic',
    },
    '&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(255, 212, 59, 0.34) !important',
    },
  },
  { dark: false }
);

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  onRun,
  onSubmit,
  readOnly = false,
  enableAutocomplete = false,
  errorLine = null,
  placeholderText = '# Write your Python code here',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  const onSubmitRef = useRef(onSubmit);

  onChangeRef.current = onChange;
  onRunRef.current = onRun;
  onSubmitRef.current = onSubmit;

  useEffect(() => {
    if (!containerRef.current) return;

    const extensions = [
      lineNumbers(),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      history(),
      indentOnInput(),
      bracketMatching(),
      python(),
      syntaxHighlighting(pymaxxLightHighlight),
      pymaxxLightTheme,
      errorLineField,
      cmPlaceholder(placeholderText),
      keymap.of([
        {
          key: 'Mod-Enter',
          run: () => {
            onRunRef.current?.();
            return true;
          },
        },
        {
          key: 'Mod-Shift-Enter',
          run: () => {
            onSubmitRef.current?.();
            return true;
          },
        },
        indentWithTab,
        ...defaultKeymap,
        ...historyKeymap,
      ]),
      EditorState.readOnly.of(readOnly),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          onChangeRef.current(update.state.doc.toString());
        }
      }),
    ];

    if (enableAutocomplete) {
      extensions.push(autocompletion());
    }

    const state = EditorState.create({
      doc: value,
      extensions,
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });

    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly, enableAutocomplete, placeholderText]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== value) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: setErrorLineEffect.of(errorLine ?? null),
    });
  }, [errorLine]);

  return <div ref={containerRef} className="w-full h-full bg-white" />;
};
