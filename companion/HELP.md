# Eiki WSP projectors

Switches Eiki WSP projectors on and off over the network. It was made for the LC-WSP3000. Other models may work if they have the same web interface.

## Configuration

- **Address**: the IP address or hostname of the projector.
- **Username** and **Password**: the login of the projector's web interface.
- **Read the power state regularly**: the feedback and the `power` variable need this. If the projector becomes slow, increase the time between readings.

## Actions

- **Power On**
- **Power Off**

## Feedbacks

- **Power is on or off**

## Variables

- `power`: On or Off.
- `module_state`: OK or Error.

The availability of this module was sponsored in part by Eric Busby.
