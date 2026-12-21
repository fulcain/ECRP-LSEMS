import { RefreshCcw } from "lucide-react";
import type { ContractWorkflow } from "../types";
import { DASHBOARD_URL, staffRosterEntry } from "../constants";
import {
  GOV_PM_COMPOSE_URL,
  GOV_STAFF_ROSTER_EDIT_URL,
} from "@/app/helpers/govLinks";
import { userGroupsHref } from "@/lib/user-groups";
import { FTP_SECTION_TEXTS } from "@/app/constants/divisions/ftd/ftp-content";


export const reinstatementWorkflow: ContractWorkflow = {
  value: "reinstatement",
  shortLabel: "Reinstatements",
  label: "Reinstatements",
  description:
    "Sign returning LSEMS employees who are rejoining after a previous tenure.",
  accent: "border-emerald-300/40 dark:border-emerald-400/40 bg-emerald-100 dark:bg-[color-mix(in_oklch,var(--color-emerald-500)_20%,var(--surface))] text-emerald-700 dark:text-emerald-300",
  border: "border-emerald-300/30 dark:border-emerald-400/30",
  badge: "bg-emerald-100 dark:bg-[color-mix(in_oklch,var(--color-emerald-500)_20%,var(--surface))] text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-400/40",
  icon: <RefreshCcw className="h-4 w-4" />,
  steps: [
    {
      id: "rei-roles",
      title: "Assign Forum Usergroups",
      description:
        "Use the app's User Groups section to set EMR as the default group and LSEMS as a non-default group.",
      actions: [
        {
          label: "Open EMR Group",
          description:
            "Open the app's User Groups tool with this reinstatee's name and the EMR group ready to add them to.",
          internal: {
            href: userGroupsHref({
              member: "{{applicantName}}",
              group: "emr",
            }),
            label: "User Groups",
          },
        },
        {
          label: "Open LSEMS Group",
          description:
            "Open the app's User Groups tool with this reinstatee's name and the LSEMS group ready to add them to.",
          internal: {
            href: userGroupsHref({
              member: "{{applicantName}}",
              group: "lsems",
            }),
            label: "User Groups",
          },
        },
      ],
    },
    {
      id: "rei-contract",
      title: "Send the Contract Link",
      description:
        "Send the contract link through Discord PM so the reinstatee can review and sign before training.",
      actions: [
        {
          label: "Open Contract Topic",
          url: "https://gov.eclipse-rp.net/viewtopic.php?t=41848",
          description: "Government forum contract link reinstatees must sign.",
        },
      ],
    },
    {
      id: "rei-badge",
      title: "Retrieve the EMR Badge",
      description:
        "Retrieve the badge from the Pillbox MD meeting room. (( Then invite the reinstatee to the faction using the F4 menu ))",
      actions: [],
    },
    {
      id: "rei-dashboard-add",
      title: "Update the Dashboard",
      description:
        "Use the 'Add Employee' option on the LSEMS Dashboard and add them to the dashboard.",
      actions: [
        {
          label: "Open LSEMS Dashboard",
          url: DASHBOARD_URL,
          description: "Internal LSEMS dashboard for roster updates.",
        },
      ],
    },
    {
      id: "rei-email",
      title: "Send Reintroduction Email",
      description:
        "Copy the reintroduction email and send it to the reinstatee so they can re-familiarise themselves with the department before reinstatement training.",
      actions: [
        {
          label: "Copy & Open Reintroduction Email",
          description:
            "Copy the reintroduction email and open a new GOV private message with its title and body ready to fill.",
          url: GOV_PM_COMPOSE_URL,
          postTitle: "Reintroduction Email",
          copyText: `[img]https://i.ibb.co/0xLYT0g/up3t-Iuh.png[/img]
[lsemssubtitle]Introduction[/lsemssubtitle]
[divbox=white]
This re-introduction email aims to give you a clear understanding of where to find important information, as well as an overview of what your training schedule will be consisted of.
[/divbox]
[lsemssubtitle]Useful Links[/lsemssubtitle]
[divbox=white]
The following is a set of links that contains useful and important information about LSEMS. If you have been away from the department for a while, it is highly recommended that you read through everything in the handbook.
[color=firebrick][list]
[*][b][url=https://gov.eclipse-rp.net/viewforum.php?f=804]General LSEMS Handbook[/url]
[*][url=https://gov.eclipse-rp.net/viewtopic.php?t=106076]Section 8 - Medical Guide[/url]
[*][url=https://gov.eclipse-rp.net/viewtopic.php?t=106080](( Section 12 - Commands))[/url]
[*][url=https://gov.eclipse-rp.net/viewtopic.php?t=106082]Section 14 - EMR Quick Guide[/url]
[/list][/color][/b]
[/divbox]
[lsemssubtitle]Training Guidelines[/lsemssubtitle]
[divbox=white]
If your skills as an EMT have not diminished, you will most likely follow the training schedule below. If you need to brush up on some topics more, you may get assigned mandatory ride-along(s) to ensure you understand everything.

When you request a training session, you will need to use our department's radio frequency, 918, to do so. Below, find a noted example of what you will radio in. You will need to replace X with the training phase you require. [b]Please ensure you mention that it is a reinstatement training to avoid any confusion with regular training.[/b]
[color=transparent]spacer[/color]
[center]"EMR [b]Lastname[/b] is requesting a field training officer to conduct [b]X[/b] reinstatement training session."[/center]
[b][i](( Make sure to transmit this via text chat [c]/r[/c] ))[/i][/b]
[color=transparent]spacer[/color]
[center][color=firebrick][b]Keep in mind that you cannot go on duty without a trainer![/b][/center]
[/color]
[/divbox]
[lsemssubtitle]Training Schedule[/lsemssubtitle]
[divbox=white]
[center][b]Reinstatement Phase I[/b][/center]
In this phase, you will be going over most things you need to know to function as an EMT, in addition to everything that may have changed in the time you were away.
[hr][/hr]
[center][b]Reinstatement Phase II[/b][/center]
This is essentially giving you room to breathe and showcase how well you can hold your ground, and it serves as the last step to catch any errors before the certification. After completing this, you can go on duty as an EMR unit, if there is an EMT-I+ on shift.
[hr][/hr]
[center][b]Certification[/b][/center]
You will be expected to give your best effort for this, as this intends to put your skills to the test with no help from the trainer. This will be conducted by a Junior Paramedic+, which has a minimum time of 1 hour 30 minutes (can be more, depending on the trainer's discretion).
[/divbox]
[lsemssubtitle]Important Reminders[/lsemssubtitle]
[divbox=white]
You may not go on duty without a trainer. If no one is available, please utilize the [url=https://gov.eclipse-rp.net/viewtopic.php?t=93170]Student Area [b](click!)[/b][/url] to request for training. Alternatively, you may use the format and guide below to reach out to other employees if you wish to schedule in that manner instead.
[spoiler=Email Format & Guide]
[divbox=white]
Are you looking to contact another member of the department? We suggest using our email format below which will assist you in communicating with other members of the Los Santos Emergency Medical Services. Make sure to [b]preview[/b] before sending!

You can get the basic signature instructions [url=https://gov.eclipse-rp.net/viewtopic.php?p=451775]here - Section 13.3 of the General Handbook.[/url]

[spoiler=Email Format]
[code]
[img]https://i.ibb.co/cXr7XYkS/HNP4ks-W.png[/img]
[divbox=white]
[img]https://i.ibb.co/TMRZzNYb/9u-Gi-Pq-F.png[/img][aligntable=right,0,0,0,0,0,0][right][font=Arial][b]
[size=150]Los Santos Emergency Medical Services[/size][/b]
[size=95]"One Team, One Mission, Saving Lives"[/size][/font]
[size=115]Subject[/size]
[size=95]DD/MMM/2024[/size]
[/right][/aligntable]
[hr]

[hr][/hr]

Kind regards,

[img]SIGNATURE[/img]
[i]Medic Name[/i]
[b]Rank[/b]
[b]Los Santos Emergency Medical Services[/b]
[/divbox]
[LSEMSfooter][/LSEMSfooter]
[/code]
[/spoiler]

We have also written an email guide that explains how to send an email on the government site with clear instructions on how to do so which will take you through the steps one at a time.

[spoiler=Email Guide]
[divbox=white]

[b][size=125]Step 1. Creating a new email[/size][/b]
[img]https://i.ibb.co/S7X8QFCW/h-Vy-QV6i.png[/img]

Click either the "Compose Message" or "New PM" button. This will lead you to the creation interface.

[hr]
[b][size=125]Step 2. Adding the recipient(s)[/size][/b]

[img]https://i.ibb.co/CKcpK4XJ/2Vo-Zdha.png[/img]

When adding individual people to the list of recipients, you simply input their name, then click it when it pops up. After that, you need to click "Add" for the name to be attached to the list of recipients. [b]If you do not click add, the person will not get the email![/b]

If you are adding multiple people, it is highly suggested that you add them one by one.

On the right, you can also see groups present. These have specific use cases and are generally not utilized in day-to-day situations. They function the same way as adding individuals to the recipient list.

[hr]
[b][size=125]Step 3. Verifying the list[/size][/b]

[img]https://i.ibb.co/Pz6yWQXR/3Q2INrs.png[/img]

As you can see, the name(s) will show if you've done it correctly.

If you do not see them in this list, the email will not be sent to them.
[hr]
[b][size=125]Step 4. Basic Formatting[/size][/b]

Copy the format you can find in the spoiler above, then paste the format into the main text box.

You can then fill out the information including the date, subject, email content, and your signature.

[hr]
[b][size=125]Step 5. Preview & Send[/size][/b]

Once previewing the email, you will see it as the recipient would. From here, you can see what you will need to change before sending the email.

Make sure to always preview before sending, as even the best of us make mistakes!

Once you are ready to send the email, click submit!

[hr]
[b][size=125][ooc]Step 6. Discord Ping[/ooc][/size][/b]

(( Go over to the MD Discord, into the #notifications channel, and tag the appropriate people or group! ))
[/divbox]
[/spoiler]
[/spoiler]
[hr][/hr]
You should ask questions if something is unclear to you. This is for your own good!
[hr][/hr]
As an EMR, you are [b]not[/b] expected to meet the [b]5 hours[/b] weekly requirement. Note that this does not mean you should neglect your training. If you feel overwhelmed, stuck or have any difficulties through your training, make use of [b]optional ride-alongs[/b]. There is no limitations to how many optional ride-alongs you may do.
[hr][/hr]
If you need to take a longer break between the Reinstatement Training phases, please [url=https://gov.eclipse-rp.net/viewforum.php?f=613]Submit a Leave of Absence here.[/url]
[hr][/hr]
If you would like to resign from LSEMS, as sad as it'll be to see you go, please do make use of the correct method. You can find the link here: [url=https://gov.eclipse-rp.net/viewforum.php?f=614]Submit Resignation here[/url]
[hr][/hr]
[color=transparent]spacer[/color]
[center][i]Best of luck with your reinstatement training![/i][/center]
[/divbox]
[lsemsfooter][/lsemsfooter]`,
        },
      ],
    },
    {
      id: "rei-application-ready",
      title: "Application is good to go",
      description:
        "The application is good to go from here. The rest is you completing the paperwork.",
      actions: [],
    },
    {
      id: "rei-reinstprofile",
      title: "Create Reinstatement Training Profile",
      description:
        "Create the Reinstatement Training Program profile for the EMR: reinstatee information header only.",
      actions: [
        {
          label: "Copy & Open Reinstatement Profile",
          description:
            "Copy the reinstatement training profile and open its posting page with the title and body ready to fill.",
          requiresName: true,
          url: "https://gov.eclipse-rp.net/posting.php?mode=post&f=601",
          postTitle: "Reinstatee Profile | {{applicantName}}",
          copyText: [
            FTP_SECTION_TEXTS.reinstatement["reinstatement-header"],
          ].join("\n"),
          canonicalNameOnly: true,
        },
        {
          label: "Copy Profile Title",
          description: "Copy the reinstatement profile title.",
          requiresName: true,
          copyText: "Reinstatee Profile | {{applicantName}}",
        },
      ],
    },
    {
      id: "rei-archive",
      title: "Search the Personnel File Archive",
      description:
        "Look up the previous personnel file in the archive. If it is up to date, unarchive it and refresh the content; if it is outdated, create a fresh file and link back to the old one.",
      actions: [
        {
          label: "Open Personnel File Archive",
          url: "https://gov.eclipse-rp.net/viewforum.php?f=624",
          description:
            "Archive sub-forum used to locate existing personnel files.",
        },
      ],
    },
    {
      id: "rei-roster",
      title: "Update the LSEMS Staff Roster",
      description:
        "Add the reinstatee to the Staff Roster using the same format used for regular hires.",
      actions: [
        {
          label: "Copy & Open Staff Roster",
          url: GOV_STAFF_ROSTER_EDIT_URL,
          description:
            "Copy the reinstatee's Staff Roster entry and open the roster topic to paste it into.",
          requiresMetadata: ["employeeProfileLink", "personnelFileLink"],
          copyText: staffRosterEntry("EMR"),
        },
        {
          label: "Copy Roster Entry",
          description:
            "Copy the standard Staff Roster template to paste into the roster topic.",
          requiresMetadata: ["employeeProfileLink", "personnelFileLink"],
          copyText:
            "[b]X[/b] - [url={{employeeProfileLink}}]#{{personnelFileNumber}}[/url] - [b]EMR[/b] - [url={{personnelFileLink}}]{{applicantName}}[/url]",
        },
      ],
    },
    {
      id: "rei-application",
      title: "Close the Reinstatement Application",
      description:
        "Use the Reinstatement Accepted format to close the application, then move it to the Reinstatement Archive.",
      actions: [],
    },
  ],
  quickLinks: [
    {
      label: "Contract Topic",
      url: "https://gov.eclipse-rp.net/viewtopic.php?t=41848",
      description: "Official contract reinstatees must sign.",
    },
    {
      label: "Reinstatement Profile",
      url: "https://gov.eclipse-rp.net/viewtopic.php?t=90535",
      description: "Reinstatement training profile template.",
    },
    {
      label: "Personnel Files Archive",
      url: "https://gov.eclipse-rp.net/viewforum.php?f=624",
      description: "Archive used to track previous tenure.",
    },
    {
      label: "Staff Roster",
      url: "https://gov.eclipse-rp.net/viewtopic.php?t=9497",
      description: "Official department roster.",
    },
    {
      label: "LSEMS Dashboard",
      url: DASHBOARD_URL,
      description: "Internal roster & operations sheets.",
    },
  ],
  oocList: [
    {
      id: "ooc-rei-0",
      label:
        "Send the LSEMS Discord invite via Discord PM if the reinstatee is no longer in the server.",
    },
    { id: "ooc-rei-1", label: "Discord: assign 'EMR Trainee' and 'Employee' roles." },
    {
      id: "ooc-rei-3",
      label:
        "Submit a government site name-change request in the LSEMS Discord #Forum-request channel.",
    },
    {
      id: "ooc-rei-4",
      label:
        "Move any Admin log from the reinstatement topic into #Player-Logs on Discord (crop out usernames if visible).",
    },
  ],
};
