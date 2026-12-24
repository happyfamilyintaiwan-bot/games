#!/usr/bin/env python3
"""產生 iPhone 捷徑：讀「健康」最近 8 天的每日步數，打開遊戲並放在網址 # 後面。
用法：python3 camino-walk/_build/shortcut.py <遊戲網址> <捷徑名稱> <輸出.shortcut>
簽署要在登入 iCloud 的 Mac 上做。照「天」分組＝健康 App 自己的每日總數，iPhone 和手錶不會重複算。"""
import plistlib, subprocess, sys, uuid, pathlib, tempfile
url, name, out = sys.argv[1:4]
A = []
def add(kind, **p):
    u = str(uuid.uuid4()).upper(); A.append({'WFWorkflowActionIdentifier': 'is.workflow.actions.' + kind, 'WFWorkflowActionParameters': {'UUID': u, **p}}); return u
def out_of(u, n): return {'Value': {'OutputUUID': u, 'Type': 'ActionOutput', 'OutputName': n}, 'WFSerializationType': 'WFTextTokenAttachment'}
item = {'Value': {'Type': 'Variable', 'VariableName': 'Repeat Item'}, 'WFSerializationType': 'WFTextTokenAttachment'}
def text(*parts):
    s, r = '', {}
    for p in parts:
        if isinstance(p, str): s += p
        else: r['{%d, 1}' % len(s)] = {'OutputUUID': p[0], 'Type': 'ActionOutput', 'OutputName': p[1]}; s += '\ufffc'
    return {'Value': {'string': s, 'attachmentsByRange': r}, 'WFSerializationType': 'WFTextTokenString'}
find = add('filter.health.quantity', WFContentItemFilter={'Value': {'WFActionParameterFilterPrefix': 1, 'WFContentPredicateBoundedDate': False, 'WFActionParameterFilterTemplates': [
    {'Bounded': True, 'Operator': 4, 'Property': 'Type', 'Removable': False, 'Values': {'Enumeration': {'Value': 'Steps', 'WFSerializationType': 'WFStringSubstitutableState'}}},
    {'Bounded': True, 'Operator': 1001, 'Property': 'Start Date', 'Removable': False, 'Values': {'Number': 8, 'Unit': 16}}]}, 'WFSerializationType': 'WFContentPredicateTableTemplate'},
    WFContentItemSortProperty='Start Date', WFContentItemSortOrder='Latest First', WFContentItemLimitEnabled=False, WFHKSampleFilteringGroupBy='Day', WFHKSampleFilteringFillMissing=False)
g = str(uuid.uuid4()).upper()
src = out_of(find, 'Health Samples'); src['Value']['Aggrandizements'] = [{'CoercionItemClass': 'WFHKSampleContentItem', 'Type': 'WFCoercionVariableAggrandizement'}]
add('repeat.each', GroupingIdentifier=g, WFControlFlowMode=0, WFInput=src)
day = add('properties.health.quantity', WFContentItemPropertyName='Start Date', WFInput=item)
md = add('format.date', WFDate=text((day, 'Start Date')), WFDateFormatStyle='Custom', WFDateFormat='MMdd', WFTimeFormatStyle='Short')
val = add('properties.health.quantity', WFContentItemPropertyName='Value', WFInput=item)
rnd = add('round', WFInput=out_of(val, 'Value'))
add('gettext', WFTextActionText=text((md, 'Formatted Date'), '_', (rnd, 'Rounded Number')))
end = add('repeat.each', GroupingIdentifier=g, WFControlFlowMode=2)
allday = add('text.combine', WFTextSeparator='Custom', WFTextCustomSeparator='-', text=out_of(end, 'Repeat Results'))
link = add('url', WFURLActionURL=text(url + '#steps=', (allday, 'Combined Text')))
add('openurl', WFInput=out_of(link, 'URL'))
wf = {'WFWorkflowName': name, 'WFWorkflowActions': A, 'WFWorkflowClientVersion': '3100.0.4.2', 'WFWorkflowMinimumClientVersion': 900, 'WFWorkflowMinimumClientVersionString': '900', 'WFWorkflowHasOutputFallback': False, 'WFWorkflowHasShortcutInputVariables': False,
      'WFWorkflowIcon': {'WFWorkflowIconStartColor': 463140863, 'WFWorkflowIconGlyphNumber': 59446}, 'WFWorkflowImportQuestions': [], 'WFWorkflowInputContentItemClasses': [], 'WFWorkflowOutputContentItemClasses': [], 'WFWorkflowTypes': []}
raw = pathlib.Path(tempfile.mkdtemp()) / (name + '.shortcut'); raw.write_bytes(plistlib.dumps(wf, fmt=plistlib.FMT_BINARY))
subprocess.run(['shortcuts', 'sign', '--mode', 'anyone', '--input', str(raw), '--output', out], check=True)
print(out, pathlib.Path(out).stat().st_size, 'bytes')
