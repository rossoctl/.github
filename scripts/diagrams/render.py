"""The rossoctl docs diagrams. See diagram.py for the conventions and usage."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from diagram import Arrow, Box, Diagram, Group, render  # noqa: E402

DIAGRAMS = {}


def diagram(fn):
    d = fn()
    DIAGRAMS[d.name] = d
    return fn


@diagram
def moca_architecture():
    # Moca splits an agent into three services (GTO deck, "Agents in the cloud
    # need a microservice architecture").
    d = Diagram('moca-architecture', 780, 376,
                'Moca splits an agent into three services. Work comes in from people, schedules '
                'and events to Moca Harness, the agent loop on warm workers. It keeps the '
                'conversation in durable session state, and sends every command to Moca Sandbox, '
                'which runs it in a fresh microVM. The harness calls the models; the sandbox '
                'reaches tools and systems.')
    d.boxes += [
        Box('in', 260, 8, 220, 46, 'People, schedules, events', kind='ext'),
        Box('state', 36, 130, 180, 96, 'Session state', 'durable,\nresumes anywhere', shape='store'),
        Box('harness', 280, 130, 180, 96, 'Moca Harness', 'the agent loop,\non warm workers', kind='accent'),
        Box('sandbox', 564, 130, 180, 96, 'Moca Sandbox', 'a fresh microVM\nper command', kind='accent'),
        Box('models', 280, 320, 180, 48, 'Models', kind='ext'),
        Box('tools', 564, 320, 180, 48, 'Tools and systems', kind='ext'),
    ]
    d.groups.append(Group(14, 86, 752, 170, 'Moca'))
    d.arrows += [
        Arrow([(370, 54), (370, 128)]),
        Arrow([(218, 178), (278, 178)], both=True),
        Arrow([(462, 178), (562, 178)], label='every command', label_at=(512, 168), both=True),
        Arrow([(370, 228), (370, 318)]),
        Arrow([(654, 228), (654, 318)]),
    ]
    return d


@diagram
def cortex_pipeline():
    # Four steps on every request (GTO deck, "Four steps on every request").
    d = Diagram('cortex-pipeline', 700, 352,
                'Your agent sends every request through Cortex, which runs four steps: intercept, '
                'in the request path; understand the model calls, tool calls and cost; act, with '
                'plugins for savings and policy; and record history, cost and a live view. The '
                'request then goes on to the models, or to the tools and APIs.')
    y, h, w = 134, 92, 140
    xs = [32, 196, 360, 524]
    d.groups.append(Group(14, 92, 672, 156, 'Cortex · on every call'))
    d.boxes += [
        Box('agent', 200, 8, 300, 50, 'Your agent', 'Claude Code, Codex, OpenCode, IBM Bob, Pi', kind='ext'),
        Box('i', xs[0], y, w, h, 'Intercept', 'sits in the\nrequest path'),
        Box('u', xs[1], y, w, h, 'Understand', 'model calls,\ntool calls, cost'),
        Box('x', xs[2], y, w, h, 'Act', 'plugins for savings\nand policy'),
        Box('r', xs[3], y, w, h, 'Record', 'history, cost,\nlive view'),
        Box('models', 130, 298, 200, 46, 'Models', kind='ext'),
        Box('tools', 370, 298, 200, 46, 'Tools and APIs', kind='ext'),
    ]
    mid = y + h / 2
    d.arrows += [Arrow([(350, 58), (350, 90)])]
    d.arrows += [Arrow([(xs[i] + w, mid), (xs[i + 1] - 2, mid)]) for i in range(3)]
    d.arrows += [Arrow([(230, 248), (230, 296)]), Arrow([(470, 248), (470, 296)])]
    return d


@diagram
def moca_sandbox_flow():
    d = Diagram('moca-sandbox-flow', 780, 318,
                'Your coding agent stays on your laptop. Its tools are mocactl sbx, over MCP. '
                'Every command goes to Moca Sandbox, which your team hosts: the control plane '
                'sends it to a KVM host, which runs it in a fresh microVM over a copy of your '
                'repository. The changes come back to your laptop as a patch.')
    d.groups.append(Group(14, 28, 232, 214, 'Your laptop', kind='plain'))
    d.groups.append(Group(360, 104, 406, 138, 'Moca Sandbox · hosted by your team'))
    d.boxes += [
        Box('agent', 30, 64, 200, 64, 'Your coding agent', 'Claude Code, OpenCode,\nCodex, IBM Bob, Pi'),
        Box('cli', 30, 158, 200, 64, 'mocactl sbx', "the agent's tools, over MCP"),
        Box('cp', 378, 150, 172, 80, 'Control plane', 'login, sandboxes,\ntemplates'),
        Box('vm', 578, 150, 172, 80, 'KVM host', 'a fresh microVM per\ncommand, over /workspace', kind='accent'),
    ]
    d.arrows += [
        Arrow([(130, 128), (130, 156)]),
        Arrow([(230, 190), (376, 190)], label='every command', label_at=(294, 180)),
        Arrow([(550, 190), (576, 190)]),
        Arrow([(464, 230), (464, 280), (130, 280), (130, 244)], dashed=True,
              label='changes come back as a patch', label_at=(297, 302)),
    ]
    return d


@diagram
def moca_harness_flow():
    d = Diagram('moca-harness-flow', 780, 392,
                'Your client or orchestrator sends work over HTTP, or with mocactl, to Moca Harness. '
                'The supervisor hands each connection to a warm worker, which runs the agent loop, '
                'keeps the session in Redis so it can resume by id, calls the models, and sends '
                'every command through the relay to a sandbox: a container, or a microVM per command.')
    d.groups.append(Group(186, 28, 580, 272, 'Moca Harness'))
    d.boxes += [
        Box('client', 8, 98, 150, 84, 'Your client', 'HTTP /turn, /v1/runs,\nor mocactl', kind='ext'),
        Box('sup', 206, 98, 150, 84, 'Supervisor', 'hands each connection\nto a warm worker'),
        Box('wk', 386, 98, 160, 84, 'Warm workers', 'run the agent loop', kind='accent'),
        Box('sb', 600, 98, 150, 84, 'Sandbox', 'a container, or a\nmicroVM per command'),
        Box('redis', 386, 212, 160, 70, 'Session state', 'Redis; resume by id', shape='store'),
        Box('models', 600, 336, 150, 46, 'Models', kind='ext'),
    ]
    d.arrows += [
        Arrow([(158, 140), (204, 140)]),
        Arrow([(356, 140), (384, 140)]),
        Arrow([(546, 140), (598, 140)], label='relay', label_at=(572, 130)),
        Arrow([(466, 182), (466, 210)], both=True),
        Arrow([(546, 168), (572, 168), (572, 250), (675, 250), (675, 334)]),
    ]
    return d


@diagram
def template_lifecycle():
    d = Diagram('template-lifecycle', 772, 262,
                'A template build is queued when it is admitted, building once a host claims it, '
                'then probing, then built. If the registration check passes it is registered and '
                'ready to use; if it fails, the build is rejected. A cancel, or a failed build or '
                'probe, ends it as failed. An admin can reject a registered build, and a '
                'registered or rejected build is retired when someone retires it or a newer '
                'build replaces it.')
    w, h, y = 132, 66, 24
    xs = [8, 164, 320, 476, 632]
    d.boxes += [
        Box('q', xs[0], y, w, h, 'queued', 'waiting for a host'),
        Box('b', xs[1], y, w, h, 'building', 'pull, boot, snapshot'),
        Box('p', xs[2], y, w, h, 'probing', 'the probe runs'),
        Box('t', xs[3], y, w, h, 'built', 'the probe passed'),
        Box('r', xs[4], y, w, h, 'registered', 'usable', kind='accent'),
        Box('f', xs[1], 186, 288, 62, 'failed', 'the build or probe failed, or it was cancelled', kind='ext'),
        Box('x', xs[3], 186, w, 62, 'rejected', 'refused at registration,\nor by an admin', kind='ext'),
        Box('z', xs[4], 186, w, 62, 'retired', 'retired, or replaced\nby a newer build', kind='ext'),
    ]
    mid = y + h / 2
    d.arrows += [Arrow([(xs[i] + w, mid), (xs[i + 1] - 2, mid)]) for i in range(4)]
    d.arrows += [
        Arrow([(74, 90), (74, 217), (162, 217)]),
        Arrow([(230, 90), (230, 184)]),
        Arrow([(386, 90), (386, 184)]),
        Arrow([(520, 90), (520, 184)]),
        Arrow([(668, 90), (668, 140), (564, 140), (564, 184)]),
        Arrow([(728, 90), (728, 184)]),
        Arrow([(608, 217), (630, 217)]),
    ]
    return d


def main():
    out = sys.argv[1]
    names = sys.argv[2:] or list(DIAGRAMS)
    os.makedirs(out, exist_ok=True)
    for n in names:
        for theme in ('light', 'dark'):
            path = os.path.join(out, f'{n}-{theme}.svg')
            with open(path, 'w') as f:
                f.write(render(DIAGRAMS[n], theme))
            print(path)


if __name__ == '__main__':
    main()
